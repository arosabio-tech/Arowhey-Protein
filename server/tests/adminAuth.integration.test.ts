import assert from "node:assert/strict";
import http from "node:http";
import { AddressInfo } from "node:net";
import { after, before, beforeEach, describe, it } from "node:test";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { createApp } from "../src/app";
import { env } from "../src/config/env";
import { User } from "../src/models";
import { hashPassword } from "../src/utils/auth";

function getIsolatedAdminTestMongoUri(): string {
  const baseUri = env.MONGODB_URI;
  if (!baseUri) {
    throw new Error("MONGODB_URI must be set in server/.env to run integration tests.");
  }

  const parsed = new URL(baseUri);
  parsed.pathname = "/arowhey_protein_ecommerce_admin_test";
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

let server: http.Server;
let baseUrl: string;

describe("Admin Authentication, RBAC & Session Lifecycle API", () => {
  before(async () => {
    const testUri = getIsolatedAdminTestMongoUri();
    await mongoose.connect(testUri, { serverSelectionTimeoutMS: 5000 });
    await User.syncIndexes();

    const app = createApp();
    server = http.createServer(app);
    await new Promise<void>((resolve) => {
      server.listen(0, "127.0.0.1", () => resolve());
    });

    const address = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${address.port}/api/v1`;
  });

  beforeEach(async () => {
    await User.deleteMany({});
  });

  after(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it("authenticates admin and staff accounts via /auth/admin/login and grants /admin/session and /admin/dashboard", async () => {
    const adminHash = await hashPassword("AdminPass123");
    const staffHash = await hashPassword("StaffPass123");

    await User.create([
      {
        fullName: "Arosa Admin",
        email: "admin-panel@example.com",
        mobileNumber: "9800000001",
        passwordHash: adminHash,
        role: "admin",
        isActive: true,
        isEmailVerified: true,
      },
      {
        fullName: "Arosa Staff",
        email: "staff-panel@example.com",
        mobileNumber: "9800000002",
        passwordHash: staffHash,
        role: "staff",
        isActive: true,
        isEmailVerified: true,
      },
    ]);

    const adminLoginRes = await fetch(`${baseUrl}/auth/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin-panel@example.com",
        password: "AdminPass123",
      }),
    });

    assert.equal(adminLoginRes.status, 200);
    const adminSetCookies = (
      adminLoginRes.headers as Headers & { getSetCookie?: () => string[] }
    ).getSetCookie?.() ?? [];
    assert.ok(
      adminSetCookies.some(
        (cookie) =>
          cookie.startsWith("arowhey_access_token=") &&
          cookie.includes("HttpOnly"),
      ),
    );

    const adminCookies = extractCookiesFromResponse(adminLoginRes);
    const sessionRes = await fetch(`${baseUrl}/admin/session`, {
      headers: { Cookie: toCookieHeader(adminCookies) },
    });
    assert.equal(sessionRes.status, 200);
    const sessionJson = (await sessionRes.json()) as {
      data: { user: { email: string; role: string; passwordHash?: string } };
    };
    assert.equal(sessionJson.data.user.email, "admin-panel@example.com");
    assert.equal(sessionJson.data.user.role, "admin");
    assert.equal("passwordHash" in sessionJson.data.user, false);

    const dashboardRes = await fetch(`${baseUrl}/admin/dashboard`, {
      headers: { Cookie: toCookieHeader(adminCookies) },
    });
    assert.equal(dashboardRes.status, 200);
    const dashboardJson = (await dashboardRes.json()) as {
      data: {
        admin: { email: string };
        phase: { code: string };
        modules: Array<{ id: string; status: string }>;
      };
    };
    assert.equal(dashboardJson.data.admin.email, "admin-panel@example.com");
    assert.equal(dashboardJson.data.phase.code, "phase_1");
    assert.ok(dashboardJson.data.modules.some((m) => m.id === "dashboard" && m.status === "active"));
    assert.ok(dashboardJson.data.modules.some((m) => m.id === "products" && m.status === "upcoming"));

    const staffLoginRes = await fetch(`${baseUrl}/auth/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "staff-panel@example.com",
        password: "StaffPass123",
      }),
    });
    assert.equal(staffLoginRes.status, 200);
    const staffCookies = extractCookiesFromResponse(staffLoginRes);
    const staffDashRes = await fetch(`${baseUrl}/admin/dashboard`, {
      headers: { Cookie: toCookieHeader(staffCookies) },
    });
    assert.equal(staffDashRes.status, 200);
  });

  it("rejects invalid admin credentials uniformly without leaking account existence", async () => {
    const adminHash = await hashPassword("AdminPass123");
    await User.create({
      fullName: "Arosa Admin",
      email: "admin-invalid@example.com",
      mobileNumber: "9800000003",
      passwordHash: adminHash,
      role: "admin",
      isActive: true,
      isEmailVerified: true,
    });

    const wrongPasswordRes = await fetch(`${baseUrl}/auth/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin-invalid@example.com",
        password: "WrongPassword1",
      }),
    });
    const missingEmailRes = await fetch(`${baseUrl}/auth/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "nonexistent-admin@example.com",
        password: "WrongPassword1",
      }),
    });

    assert.equal(wrongPasswordRes.status, 401);
    assert.equal(missingEmailRes.status, 401);
    const wrongJson = (await wrongPasswordRes.json()) as { message: string };
    const missingJson = (await missingEmailRes.json()) as { message: string };
    assert.equal(wrongJson.message, missingJson.message);
    assert.equal(Object.keys(extractCookiesFromResponse(wrongPasswordRes)).length, 0);
  });

  it("blocks customer accounts from /auth/admin/login, /auth/admin/refresh, /admin/session, and /admin/dashboard", async () => {
    const customerHash = await hashPassword("CustomerPass1");
    await User.create({
      fullName: "Regular Customer",
      email: "customer-blocked@example.com",
      mobileNumber: "9800000004",
      passwordHash: customerHash,
      role: "customer",
      isActive: true,
      isEmailVerified: true,
    });

    const customerToAdminLogin = await fetch(`${baseUrl}/auth/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "customer-blocked@example.com",
        password: "CustomerPass1",
      }),
    });
    assert.equal(customerToAdminLogin.status, 403);
    assert.equal(Object.keys(extractCookiesFromResponse(customerToAdminLogin)).length, 0);

    const customerLogin = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "customer-blocked@example.com",
        password: "CustomerPass1",
      }),
    });
    assert.equal(customerLogin.status, 200);
    const customerCookies = extractCookiesFromResponse(customerLogin);

    const customerSessionRes = await fetch(`${baseUrl}/admin/session`, {
      headers: { Cookie: toCookieHeader(customerCookies) },
    });
    assert.equal(customerSessionRes.status, 403);

    const customerDashRes = await fetch(`${baseUrl}/admin/dashboard`, {
      headers: { Cookie: toCookieHeader(customerCookies) },
    });
    assert.equal(customerDashRes.status, 403);

    const customerAdminRefreshRes = await fetch(`${baseUrl}/auth/admin/refresh`, {
      method: "POST",
      headers: { Cookie: toCookieHeader(customerCookies) },
    });
    assert.equal(customerAdminRefreshRes.status, 403);
  });

  it("rejects unauthenticated and expired sessions, rotates valid admin refresh tokens, and invalidates sessions on logout", async () => {
    const adminHash = await hashPassword("AdminPass123");
    const adminUser = await User.create({
      fullName: "Session Admin",
      email: "admin-session@example.com",
      mobileNumber: "9800000005",
      passwordHash: adminHash,
      role: "admin",
      isActive: true,
      isEmailVerified: true,
    });

    const unauthSession = await fetch(`${baseUrl}/admin/session`);
    assert.equal(unauthSession.status, 401);
    const unauthDash = await fetch(`${baseUrl}/admin/dashboard`);
    assert.equal(unauthDash.status, 401);

    const expiredAccessToken = jwt.sign(
      {
        sub: adminUser._id.toString(),
        role: "admin",
        tv: adminUser.tokenVersion,
        tokenType: "access",
      },
      env.JWT_ACCESS_SECRET,
      {
        expiresIn: -10,
        issuer: "arowhey-api",
        audience: "arowhey-client",
      },
    );

    const expiredSessionRes = await fetch(`${baseUrl}/admin/session`, {
      headers: { Cookie: `arowhey_access_token=${expiredAccessToken}` },
    });
    assert.equal(expiredSessionRes.status, 401);

    const loginRes = await fetch(`${baseUrl}/auth/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin-session@example.com",
        password: "AdminPass123",
      }),
    });
    assert.equal(loginRes.status, 200);
    const initialCookies = extractCookiesFromResponse(loginRes);

    // Simulate expired access cookie with valid refresh cookie -> refresh succeeds
    const refreshRes = await fetch(`${baseUrl}/auth/admin/refresh`, {
      method: "POST",
      headers: { Cookie: `arowhey_refresh_token=${initialCookies.arowhey_refresh_token}` },
    });
    assert.equal(refreshRes.status, 200);
    const rotatedCookies = extractCookiesFromResponse(refreshRes);
    assert.ok(rotatedCookies.arowhey_access_token);

    // Logout clears cookies AND increments tokenVersion so prior cookies cannot replay
    const logoutRes = await fetch(`${baseUrl}/auth/admin/logout`, {
      method: "POST",
      headers: { Cookie: toCookieHeader(rotatedCookies) },
    });
    assert.equal(logoutRes.status, 200);

    const replayAfterLogout = await fetch(`${baseUrl}/admin/session`, {
      headers: { Cookie: toCookieHeader(rotatedCookies) },
    });
    assert.equal(replayAfterLogout.status, 401);

    const refreshAfterLogout = await fetch(`${baseUrl}/auth/admin/refresh`, {
      method: "POST",
      headers: { Cookie: toCookieHeader(rotatedCookies) },
    });
    assert.equal(refreshAfterLogout.status, 401);
  });
});
