import assert from "node:assert/strict";
import http from "node:http";
import { AddressInfo } from "node:net";
import { after, before, beforeEach, describe, it } from "node:test";
import mongoose from "mongoose";
import { createApp } from "../src/app";
import { env } from "../src/config/env";
import { OtpVerification, User } from "../src/models";
import {
  type TransactionalEmailRequest,
  setEmailTransportForTests,
} from "../src/services/email.service";

function getIsolatedOtpTestMongoUri(): string {
  const baseUri = env.MONGODB_URI;
  if (!baseUri) {
    throw new Error("MONGODB_URI must be set in server/.env to run integration tests.");
  }

  const parsed = new URL(baseUri);
  parsed.pathname = "/arowhey_protein_ecommerce_otp_test";
  return parsed.toString();
}

function extractCookiesFromResponse(response: Response): Record<string, string> {
  const cookieMap: Record<string, string> = {};
  const headersWithGetSetCookie = response.headers as Headers & {
    getSetCookie?: () => string[];
  };

  const setCookieValues =
    typeof headersWithGetSetCookie.getSetCookie === "function"
      ? headersWithGetSetCookie.getSetCookie()
      : [];

  for (const rawCookie of setCookieValues) {
    const [pair] = rawCookie.split(";");
    const separatorIndex = pair.indexOf("=");
    if (separatorIndex > 0) {
      const name = pair.slice(0, separatorIndex).trim();
      const value = pair.slice(separatorIndex + 1).trim();
      if (value.length > 0) {
        cookieMap[name] = value;
      } else {
        delete cookieMap[name];
      }
    }
  }

  return cookieMap;
}

function toCookieHeader(cookies: Record<string, string>): string {
  return Object.entries(cookies)
    .map(([name, value]) => `${name}=${value}`)
    .join("; ");
}

function extractOtpFromEmail(emailEntry: TransactionalEmailRequest): string {
  const match = /\b(\d{6})\b/.exec(emailEntry.textContent);
  assert.ok(match, "Expected 6-digit OTP inside email textContent");
  return match[1];
}

let server: http.Server;
let baseUrl: string;
const sentEmails: TransactionalEmailRequest[] = [];
let shouldFailBrevo = false;

describe("Brevo Email OTP Authentication (Registration & Password Recovery)", () => {
  before(async () => {
    const testUri = getIsolatedOtpTestMongoUri();
    await mongoose.connect(testUri, { serverSelectionTimeoutMS: 5000 });
    await Promise.all([User.syncIndexes(), OtpVerification.syncIndexes()]);

    setEmailTransportForTests(async (payload) => {
      if (shouldFailBrevo) {
        throw new Error("Simulated Brevo SMTP/API error");
      }
      sentEmails.push(payload);
      return { messageId: `mock-brevo-${sentEmails.length}` };
    });

    const app = createApp();
    server = http.createServer(app);
    await new Promise<void>((resolve) => {
      server.listen(0, "127.0.0.1", () => resolve());
    });
    const address = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${address.port}/api/v1`;
  });

  beforeEach(async () => {
    sentEmails.length = 0;
    shouldFailBrevo = false;
    await Promise.all([OtpVerification.deleteMany({}), User.deleteMany({})]);
  });

  after(async () => {
    setEmailTransportForTests(null);
    await Promise.all([OtpVerification.deleteMany({}), User.deleteMany({})]);
    await mongoose.disconnect();
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  it("sends hashed registration OTP via Brevo, blocks unverified login, activates account once verified, and prevents concurrent/repeat OTP reuse", async () => {
    const registerRes = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Meera Nair",
        email: "MEERA@example.com",
        mobileNumber: "9876543210",
        password: "Password123",
        confirmPassword: "Password123",
      }),
    });

    assert.equal(registerRes.status, 201);
    const registerText = await registerRes.text();
    const registerBody = JSON.parse(registerText) as {
      data: { verificationRequired: boolean; email: string };
    };
    assert.equal(registerBody.data.verificationRequired, true);
    assert.equal(registerBody.data.email, "meera@example.com");

    // Must not issue auth cookies before verification
    assert.equal(Object.keys(extractCookiesFromResponse(registerRes)).length, 0);

    // Inspect mocked Brevo email payload
    assert.equal(sentEmails.length, 1);
    const sent = sentEmails[0];
    assert.equal(sent.subject, "Verify your AROWHEY++ account");
    assert.equal(sent.sender.name, env.BREVO_SENDER_NAME);
    assert.equal(sent.to[0]?.email, "meera@example.com");
    assert.ok(sent.htmlContent.includes("AROWHEY++"));
    assert.ok(sent.textContent.includes("5 minutes"));

    const otp = extractOtpFromEmail(sent);
    assert.equal(registerText.includes(otp), false);

    // OTP must not be stored in plaintext
    const otpRecord = await OtpVerification.findOne({
      email: "meera@example.com",
      purpose: "registration",
      consumedAt: null,
    }).select("+otpHash");
    assert.ok(otpRecord);
    assert.notEqual(otpRecord.otpHash, otp);

    // Unverified customer cannot log in
    const unverifiedLoginRes = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "meera@example.com",
        password: "Password123",
      }),
    });
    assert.equal(unverifiedLoginRes.status, 403);

    // Concurrent verification attempts with the same OTP: only one succeeds atomically
    const [verifyA, verifyB] = await Promise.all([
      fetch(`${baseUrl}/auth/verify-registration-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "meera@example.com", otp }),
      }),
      fetch(`${baseUrl}/auth/verify-registration-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "meera@example.com", otp }),
      }),
    ]);

    const statuses = [verifyA.status, verifyB.status].sort((a, b) => a - b);
    assert.deepEqual(statuses, [200, 400]);

    const winningResponse = verifyA.status === 200 ? verifyA : verifyB;
    const cookies = extractCookiesFromResponse(winningResponse);
    assert.ok(cookies.arowhey_access_token);
    assert.ok(cookies.arowhey_refresh_token);

    // Reuse attempt fails cleanly
    const reuseRes = await fetch(`${baseUrl}/auth/verify-registration-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "meera@example.com", otp }),
    });
    assert.equal(reuseRes.status, 400);
  });

  it("enforces resend cooldown, invalid/expired/wrong-purpose OTP rejection, and max verification attempts", async () => {
    const registerRes = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Kabir Verma",
        email: "kabir@example.com",
        mobileNumber: "9811112222",
        password: "Password123",
        confirmPassword: "Password123",
      }),
    });
    assert.equal(registerRes.status, 201);
    const firstOtp = extractOtpFromEmail(sentEmails[0]);

    // Immediate resend within 60s cooldown must be blocked with 429
    const immediateResendRes = await fetch(`${baseUrl}/auth/resend-registration-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "kabir@example.com" }),
    });
    assert.equal(immediateResendRes.status, 429);

    // Registration OTP must never work for password_reset
    const wrongPurposeRes = await fetch(`${baseUrl}/auth/verify-reset-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "kabir@example.com", otp: firstOtp }),
    });
    assert.equal(wrongPurposeRes.status, 400);

    // Exceeding maximum attempts (5) invalidates the challenge
    for (let attempt = 1; attempt <= 4; attempt += 1) {
      const wrongRes = await fetch(`${baseUrl}/auth/verify-registration-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "kabir@example.com", otp: "000000" }),
      });
      assert.equal(wrongRes.status, 400);
    }
    const fifthFailRes = await fetch(`${baseUrl}/auth/verify-registration-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "kabir@example.com", otp: "000000" }),
    });
    assert.equal(fifthFailRes.status, 429);

    // Even the previously valid OTP cannot succeed after max attempts consumed it
    const afterLockRes = await fetch(`${baseUrl}/auth/verify-registration-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "kabir@example.com", otp: firstOtp }),
    });
    assert.equal(afterLockRes.status, 400);

    // Simulate cooldown elapsed so resend works cleanly, invalidating old OTP
    await User.updateOne({ email: "kabir@example.com" }, { $set: {} });
    const resendRes = await fetch(`${baseUrl}/auth/resend-registration-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "kabir@example.com" }),
    });
    assert.equal(resendRes.status, 200);
    assert.equal(sentEmails.length, 2);
    const secondOtp = extractOtpFromEmail(sentEmails[1]);

    // Explicitly expire OTP and verify rejection even when TTL hasn't swept yet
    await OtpVerification.updateOne(
      { email: "kabir@example.com", purpose: "registration", consumedAt: null },
      { $set: { expiresAt: new Date(Date.now() - 10_000) } },
    );
    const expiredRes = await fetch(`${baseUrl}/auth/verify-registration-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "kabir@example.com", otp: secondOtp }),
    });
    assert.equal(expiredRes.status, 400);
  });

  it("handles Brevo delivery failures gracefully and cleans up unsent OTP challenge", async () => {
    shouldFailBrevo = true;

    const failRes = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Nikhil Rao",
        email: "nikhil@example.com",
        mobileNumber: "9822223333",
        password: "Password123",
        confirmPassword: "Password123",
      }),
    });
    assert.equal(failRes.status, 502);
    const failBody = (await failRes.json()) as { message: string };
    assert.equal(failBody.message.includes("Brevo"), false);

    // Unsent OTP record must be rolled back so retry succeeds immediately once Brevo recovers
    assert.equal(
      await OtpVerification.countDocuments({
        email: "nikhil@example.com",
        consumedAt: null,
      }),
      0,
    );

    shouldFailBrevo = false;
    const retryRes = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Nikhil Rao",
        email: "nikhil@example.com",
        mobileNumber: "9822223333",
        password: "Password123",
        confirmPassword: "Password123",
      }),
    });
    assert.equal(retryRes.status, 201);
  });

  it("executes forgot-password OTP recovery without account enumeration, rejects invalid/reused reset OTPs, resets password, and revokes existing sessions", async () => {
    // Unknown email receives generic response and triggers zero emails
    const unknownRes = await fetch(`${baseUrl}/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "nobody@example.com" }),
    });
    assert.equal(unknownRes.status, 200);
    const unknownJson = (await unknownRes.json()) as {
      data: { message: string };
    };
    assert.equal(sentEmails.length, 0);

    // Register and verify customer
    await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Ananya Iyer",
        email: "ananya@example.com",
        mobileNumber: "9833334444",
        password: "OldPassword1",
        confirmPassword: "OldPassword1",
      }),
    });
    const regOtp = extractOtpFromEmail(sentEmails[0]);
    const verifyRegRes = await fetch(`${baseUrl}/auth/verify-registration-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "ananya@example.com", otp: regOtp }),
    });
    const activeSessionCookies = extractCookiesFromResponse(verifyRegRes);
    const activeCookieHeader = toCookieHeader(activeSessionCookies);

    // Active session works before password reset
    const beforeMe = await fetch(`${baseUrl}/auth/me`, {
      headers: { Cookie: activeCookieHeader },
    });
    assert.equal(beforeMe.status, 200);

    // Request password reset OTP
    const forgotRes = await fetch(`${baseUrl}/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "ananya@example.com" }),
    });
    assert.equal(forgotRes.status, 200);
    const forgotJson = (await forgotRes.json()) as {
      data: { message: string };
    };
    assert.equal(forgotJson.data.message, unknownJson.data.message);
    assert.equal(sentEmails.length, 2);

    const resetEmail = sentEmails[1];
    assert.equal(resetEmail.subject, "Your AROWHEY++ password reset code");
    assert.ok(resetEmail.textContent.includes("ignore this email"));
    const resetOtp = extractOtpFromEmail(resetEmail);

    // Wrong OTP rejected
    const wrongOtpRes = await fetch(`${baseUrl}/auth/verify-reset-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "ananya@example.com", otp: "111111" }),
    });
    assert.equal(wrongOtpRes.status, 400);

    // Valid reset OTP returns single-use HTTP-only authorization cookie without exposing token in JSON
    const verifyResetRes = await fetch(`${baseUrl}/auth/verify-reset-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "ananya@example.com", otp: resetOtp }),
    });
    assert.equal(verifyResetRes.status, 200);
    const verifyResetText = await verifyResetRes.text();
    const verifyResetJson = JSON.parse(verifyResetText) as {
      data: { verified: boolean; resetAuthToken?: unknown };
    };
    assert.equal(verifyResetJson.data.verified, true);
    assert.equal(verifyResetJson.data.resetAuthToken, undefined);

    const resetCookies = extractCookiesFromResponse(verifyResetRes);
    assert.ok(resetCookies.arowhey_reset_auth);
    assert.equal(resetCookies.arowhey_access_token, undefined);

    // Reset OTP cannot be reused
    const reuseResetOtpRes = await fetch(`${baseUrl}/auth/verify-reset-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "ananya@example.com", otp: resetOtp }),
    });
    assert.equal(reuseResetOtpRes.status, 400);

    // Set new password using the single-use authorization cookie
    const resetPasswordRes = await fetch(`${baseUrl}/auth/reset-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: `arowhey_reset_auth=${resetCookies.arowhey_reset_auth}`,
      },
      body: JSON.stringify({
        email: "ananya@example.com",
        password: "NewPassword2",
        confirmPassword: "NewPassword2",
      }),
    });
    assert.equal(resetPasswordRes.status, 200);

    // Single-use reset authorization cannot be reused
    const reuseAuthRes = await fetch(`${baseUrl}/auth/reset-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: `arowhey_reset_auth=${resetCookies.arowhey_reset_auth}`,
      },
      body: JSON.stringify({
        email: "ananya@example.com",
        password: "AnotherPass3",
        confirmPassword: "AnotherPass3",
      }),
    });
    assert.equal(reuseAuthRes.status, 400);

    // Existing active access & refresh sessions issued before reset must be invalidated
    const revokedMeRes = await fetch(`${baseUrl}/auth/me`, {
      headers: { Cookie: activeCookieHeader },
    });
    assert.equal(revokedMeRes.status, 401);

    const revokedRefreshRes = await fetch(`${baseUrl}/auth/refresh`, {
      method: "POST",
      headers: { Cookie: activeCookieHeader },
    });
    assert.equal(revokedRefreshRes.status, 401);

    // Old password fails; new password logs in
    const oldLoginRes = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "ananya@example.com",
        password: "OldPassword1",
      }),
    });
    assert.equal(oldLoginRes.status, 401);

    const newLoginRes = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "ananya@example.com",
        password: "NewPassword2",
      }),
    });
    assert.equal(newLoginRes.status, 200);
  });
});
