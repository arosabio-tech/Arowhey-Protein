import assert from "node:assert/strict";
import http from "node:http";
import { AddressInfo } from "node:net";
import { after, before, beforeEach, describe, it } from "node:test";
import express from "express";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import { createApp } from "../src/app";
import { authenticate, requireRole } from "../src/middleware/auth";
import { errorHandler } from "../src/middleware/errorHandler";
import {
  Address,
  OtpVerification,
  Product,
  ProductVariant,
  User,
} from "../src/models";
import { seedArowheyProduct } from "../src/seeds/seedProducts";
import {
  type TransactionalEmailRequest,
  setEmailTransportForTests,
} from "../src/services/email.service";
import { hashPassword } from "../src/utils/auth";
import { getIsolatedTestMongoUri } from "./testDb";
import { trustedFetch as fetch } from "./testHttp";

const SUITE_DB_NAME = "arowhey_protein_ecommerce_auth_test";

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
let adminCheckServer: http.Server;
let adminCheckBaseUrl: string;
const sentEmails: TransactionalEmailRequest[] = [];

function extractLatestOtp(email: string): string {
  const matchEmail = [...sentEmails]
    .reverse()
    .find((entry) => entry.to.some((recipient) => recipient.email === email.toLowerCase()));
  assert.ok(matchEmail, `Expected transactional OTP email for ${email}`);
  const otpMatch = /\b(\d{6})\b/.exec(matchEmail.textContent);
  assert.ok(otpMatch, "Expected 6-digit OTP inside email textContent");
  return otpMatch[1];
}

async function registerAndVerifyCustomer(payload: {
  fullName: string;
  email: string;
  mobileNumber: string;
  password: string;
  confirmPassword: string;
}) {
  const registerRes = await fetch(`${baseUrl}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  assert.equal(registerRes.status, 201);
  assert.equal(Object.keys(extractCookiesFromResponse(registerRes)).length, 0);

  const otp = extractLatestOtp(payload.email);
  const verifyRes = await fetch(`${baseUrl}/auth/verify-registration-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: payload.email.toLowerCase(), otp }),
  });
  assert.equal(verifyRes.status, 200);
  return {
    registerRes,
    verifyRes,
    cookies: extractCookiesFromResponse(verifyRes),
  };
}

describe("Customer Authentication, Address Ownership & Checkout Validation API", () => {
  before(async () => {
    const testUri = getIsolatedTestMongoUri(SUITE_DB_NAME);
    await mongoose.connect(testUri, { serverSelectionTimeoutMS: 5000 });
    await Promise.all([
      User.syncIndexes(),
      OtpVerification.syncIndexes(),
      Address.syncIndexes(),
      Product.syncIndexes(),
      ProductVariant.syncIndexes(),
    ]);
    setEmailTransportForTests(async (emailPayload) => {
      sentEmails.push(emailPayload);
      return { messageId: `mock-${sentEmails.length}` };
    });

    const app = createApp();
    server = http.createServer(app);
    await new Promise<void>((resolve) => {
      server.listen(0, "127.0.0.1", () => resolve());
    });
    const address = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${address.port}/api/v1`;

    // Isolated Express instance testing authenticate + requireRole("admin", "staff")
    const rbacApp = express();
    rbacApp.use(express.json());
    rbacApp.use(cookieParser());
    rbacApp.get(
      "/api/v1/_test-admin/summary",
      authenticate,
      requireRole("admin", "staff"),
      (req, res) => {
        res.status(200).json({ success: true, role: req.user?.role });
      },
    );
    rbacApp.use(errorHandler);
    adminCheckServer = http.createServer(rbacApp);
    await new Promise<void>((resolve) => {
      adminCheckServer.listen(0, "127.0.0.1", () => resolve());
    });
    const rbacAddress = adminCheckServer.address() as AddressInfo;
    adminCheckBaseUrl = `http://127.0.0.1:${rbacAddress.port}/api/v1`;
  });

  beforeEach(async () => {
    sentEmails.length = 0;
    await Promise.all([
      OtpVerification.deleteMany({}),
      Address.deleteMany({}),
      User.deleteMany({}),
      ProductVariant.deleteMany({}),
      Product.deleteMany({}),
    ]);
  });

  after(async () => {
    setEmailTransportForTests(null);
    if (mongoose.connection.readyState === 1) {
      await Promise.all([
        OtpVerification.deleteMany({}),
        Address.deleteMany({}),
        User.deleteMany({}),
        ProductVariant.deleteMany({}),
        Product.deleteMany({}),
      ]);
      await mongoose.disconnect();
    }
    await Promise.all([
      server
        ? new Promise<void>((resolve, reject) => {
            server.close((err) => (err ? reject(err) : resolve()));
          })
        : Promise.resolve(),
      adminCheckServer
        ? new Promise<void>((resolve, reject) => {
            adminCheckServer.close((err) => (err ? reject(err) : resolve()));
          })
        : Promise.resolve(),
    ]);
  });

  it("registers a customer with bcrypt hashing, safe user output, HTTP-only cookies after OTP verification, and duplicate email rejection", async () => {
    const { verifyRes, cookies } = await registerAndVerifyCustomer({
      fullName: "Aarav Sharma",
      email: "aarav@example.com",
      mobileNumber: "9876543210",
      password: "Password123",
      confirmPassword: "Password123",
    });

    const verifyBody = (await verifyRes.json()) as {
      success: boolean;
      data: { user: Record<string, unknown> };
    };
    assert.equal(verifyBody.success, true);
    assert.equal(verifyBody.data.user.email, "aarav@example.com");
    assert.equal(verifyBody.data.user.role, "customer");
    assert.equal(verifyBody.data.user.passwordHash, undefined);

    assert.ok(cookies.arowhey_access_token);
    assert.ok(cookies.arowhey_refresh_token);

    const dbUser = await User.findOne({ email: "aarav@example.com" }).select(
      "+passwordHash",
    );
    assert.ok(dbUser);
    assert.equal(dbUser.isEmailVerified, true);
    assert.notEqual(dbUser.passwordHash, "Password123");
    assert.ok(dbUser.passwordHash.startsWith("$2"));

    // Duplicate email must fail with 409
    const duplicateRes = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Aarav Copy",
        email: "AARAV@example.com",
        mobileNumber: "9876543211",
        password: "Password123",
        confirmPassword: "Password123",
      }),
    });
    assert.equal(duplicateRes.status, 409);
  });

  it("logs in valid customer, rejects invalid login without email enumeration, verifies /me, and logs out cleanly", async () => {
    await registerAndVerifyCustomer({
      fullName: "Priya Nair",
      email: "priya@example.com",
      mobileNumber: "9811122233",
      password: "Password123",
      confirmPassword: "Password123",
    });

    const wrongPasswordRes = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "priya@example.com",
        password: "WrongPassword1",
      }),
    });
    const missingEmailRes = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "unknown-customer@example.com",
        password: "WrongPassword1",
      }),
    });

    assert.equal(wrongPasswordRes.status, 401);
    assert.equal(missingEmailRes.status, 401);
    const wrongJson = (await wrongPasswordRes.json()) as { message: string };
    const missingJson = (await missingEmailRes.json()) as { message: string };
    assert.equal(wrongJson.message, missingJson.message);

    const loginRes = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "priya@example.com",
        password: "Password123",
      }),
    });
    assert.equal(loginRes.status, 200);
    const cookies = extractCookiesFromResponse(loginRes);
    assert.ok(cookies.arowhey_access_token);

    const meRes = await fetch(`${baseUrl}/auth/me`, {
      headers: { Cookie: toCookieHeader(cookies) },
    });
    assert.equal(meRes.status, 200);
    const meJson = (await meRes.json()) as {
      data: { user: { email: string; role: string } };
    };
    assert.equal(meJson.data.user.email, "priya@example.com");
    assert.equal(meJson.data.user.role, "customer");

    const logoutRes = await fetch(`${baseUrl}/auth/logout`, {
      method: "POST",
      headers: { Cookie: toCookieHeader(cookies) },
    });
    assert.equal(logoutRes.status, 200);

    const unauthMeRes = await fetch(`${baseUrl}/auth/me`);
    assert.equal(unauthMeRes.status, 401);
  });

  it("handles forgot-password safely without leaking OTPs or reset tokens in API responses", async () => {
    await registerAndVerifyCustomer({
      fullName: "Rohan Verma",
      email: "rohan@example.com",
      mobileNumber: "9822233344",
      password: "Password123",
      confirmPassword: "Password123",
    });

    const forgotRes = await fetch(`${baseUrl}/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "rohan@example.com" }),
    });
    assert.equal(forgotRes.status, 200);
    const forgotText = await forgotRes.text();
    const forgotJson = JSON.parse(forgotText) as {
      data: {
        emailAccepted: boolean;
        message: string;
      };
    };
    assert.equal(forgotJson.data.emailAccepted, true);
    assert.equal(
      forgotJson.data.message,
      "If an account exists for this email, a verification code has been sent.",
    );
    const resetOtp = extractLatestOtp("rohan@example.com");
    assert.equal(forgotText.includes(resetOtp), false);
    assert.equal(forgotText.includes("token="), false);

    const otpDoc = await OtpVerification.findOne({
      email: "rohan@example.com",
      purpose: "password_reset",
      consumedAt: null,
    }).select("+otpHash");
    assert.ok(otpDoc?.otpHash);
    assert.notEqual(otpDoc.otpHash, resetOtp);
  });

  it("enforces delivery address CRUD, Indian PIN validation, and customer ownership isolation", async () => {
    const regA = await registerAndVerifyCustomer({
      fullName: "Customer A",
      email: "cust-a@example.com",
      mobileNumber: "9810000001",
      password: "Password123",
      confirmPassword: "Password123",
    });
    const cookiesA = toCookieHeader(regA.cookies);

    const regB = await registerAndVerifyCustomer({
      fullName: "Customer B",
      email: "cust-b@example.com",
      mobileNumber: "9810000002",
      password: "Password123",
      confirmPassword: "Password123",
    });
    const cookiesB = toCookieHeader(regB.cookies);

    // Invalid Indian PIN must fail validation
    const invalidPinRes = await fetch(`${baseUrl}/addresses`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: cookiesA,
      },
      body: JSON.stringify({
        fullName: "Customer A",
        mobileNumber: "9810000001",
        houseFlatBuilding: "Flat 101, Sunrise Towers",
        streetAreaLocality: "MG Road, Indiranagar",
        city: "Bengaluru",
        state: "Karnataka",
        pinCode: "012345",
      }),
    });
    assert.equal(invalidPinRes.status, 400);

    // Valid address for Customer A
    const createRes = await fetch(`${baseUrl}/addresses`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: cookiesA,
      },
      body: JSON.stringify({
        fullName: "Customer A",
        mobileNumber: "9810000001",
        houseFlatBuilding: "Flat 101, Sunrise Towers",
        streetAreaLocality: "MG Road, Indiranagar",
        landmark: "Near Metro Station",
        city: "Bengaluru",
        state: "Karnataka",
        pinCode: "560038",
      }),
    });
    assert.equal(createRes.status, 201);
    const createdJson = (await createRes.json()) as {
      data: { address: { id: string; isDefault: boolean; serviceability: { provider: string; status: string } } };
    };
    const addressId = createdJson.data.address.id;
    assert.equal(createdJson.data.address.isDefault, true);
    assert.equal(createdJson.data.address.serviceability.provider, "shiprocket");
    assert.equal(createdJson.data.address.serviceability.status, "pending_integration");

    // Customer A updates own address
    const updateRes = await fetch(`${baseUrl}/addresses/${addressId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Cookie: cookiesA,
      },
      body: JSON.stringify({ city: "Bengaluru Urban", pinCode: "560001" }),
    });
    assert.equal(updateRes.status, 200);

    // Customer B cannot read, update, or delete Customer A's address
    const listBRes = await fetch(`${baseUrl}/addresses`, {
      headers: { Cookie: cookiesB },
    });
    const listBJson = (await listBRes.json()) as { data: { addresses: unknown[] } };
    assert.equal(listBJson.data.addresses.length, 0);

    const patchByB = await fetch(`${baseUrl}/addresses/${addressId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Cookie: cookiesB,
      },
      body: JSON.stringify({ city: "Tampered" }),
    });
    assert.equal(patchByB.status, 404);

    const deleteByB = await fetch(`${baseUrl}/addresses/${addressId}`, {
      method: "DELETE",
      headers: { Cookie: cookiesB },
    });
    assert.equal(deleteByB.status, 404);
  });

  it("enforces strict role separation between customer and admin/staff accounts", async () => {
    const adminHash = await hashPassword("AdminPass123");
    await User.create({
      fullName: "Admin User",
      email: "admin@example.com",
      mobileNumber: "9899999999",
      passwordHash: adminHash,
      role: "admin",
      isActive: true,
      isEmailVerified: true,
    });

    const regCust = await registerAndVerifyCustomer({
      fullName: "Customer User",
      email: "customer@example.com",
      mobileNumber: "9877777777",
      password: "Password123",
      confirmPassword: "Password123",
    });
    const customerCookies = toCookieHeader(regCust.cookies);

    // Customer blocked from admin endpoint (403)
    const customerToAdmin = await fetch(`${adminCheckBaseUrl}/_test-admin/summary`, {
      headers: { Cookie: customerCookies },
    });
    assert.equal(customerToAdmin.status, 403);

    // Admin allowed on admin endpoint (200), using auth cookie issued by real /auth/login
    const adminLoginRes = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin@example.com",
        password: "AdminPass123",
      }),
    });
    const adminCookies = toCookieHeader(extractCookiesFromResponse(adminLoginRes));
    const adminToAdmin = await fetch(`${adminCheckBaseUrl}/_test-admin/summary`, {
      headers: { Cookie: adminCookies },
    });
    assert.equal(adminToAdmin.status, 200);

    // Admin blocked from customer-only address endpoint (403)
    const adminToCustomerAddresses = await fetch(`${baseUrl}/addresses`, {
      headers: { Cookie: adminCookies },
    });
    assert.equal(adminToCustomerAddresses.status, 403);
  });

  it("validates checkout server-side: rejects unauthenticated users, pending prices, tampered fields, cross-origin CSRF, and computes authoritative totals", async () => {
    const { variants } = await seedArowheyProduct();
    const chocolate = variants.find((v) => v.flavour === "Chocolate")!;
    const kesar = variants.find((v) => v.flavour === "Kesar Elaichi")!;

    const regA = await registerAndVerifyCustomer({
      fullName: "Checkout Tester",
      email: "checkout@example.com",
      mobileNumber: "9812345678",
      password: "Password123",
      confirmPassword: "Password123",
    });
    const cookiesA = toCookieHeader(regA.cookies);

    const addrRes = await fetch(`${baseUrl}/addresses`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: cookiesA,
      },
      body: JSON.stringify({
        fullName: "Checkout Tester",
        mobileNumber: "9812345678",
        houseFlatBuilding: "12B Lotus Residency",
        streetAreaLocality: "Sector 18",
        city: "Noida",
        state: "Uttar Pradesh",
        pinCode: "201301",
      }),
    });
    const addrJson = (await addrRes.json()) as {
      data: { address: { id: string } };
    };
    const addressId = addrJson.data.address.id;

    // 1. Unauthenticated request blocked
    const unauthCheckout = await fetch(`${baseUrl}/checkout/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        addressId,
        items: [{ variantId: chocolate._id.toString(), quantity: 1 }],
      }),
    });
    assert.equal(unauthCheckout.status, 401);

    // 2. Disallowed Origin rejected (CSRF protection)
    const csrfBlocked = await fetch(`${baseUrl}/checkout/validate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: cookiesA,
        Origin: "https://evil-site.example",
      },
      body: JSON.stringify({
        addressId,
        items: [{ variantId: chocolate._id.toString(), quantity: 1 }],
      }),
    });
    assert.equal(csrfBlocked.status, 403);

    // 3. Pending sellingPrice/availability rejected with 422
    const pendingRes = await fetch(`${baseUrl}/checkout/validate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: cookiesA,
      },
      body: JSON.stringify({
        addressId,
        items: [{ variantId: chocolate._id.toString(), quantity: 1 }],
      }),
    });
    assert.equal(pendingRes.status, 422);

    // 4. Reject extra client-submitted price fields via strict schema
    const extraPriceFieldRes = await fetch(`${baseUrl}/checkout/validate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: cookiesA,
      },
      body: JSON.stringify({
        addressId,
        items: [{ variantId: chocolate._id.toString(), quantity: 1, unitPrice: 1 }],
      }),
    });
    assert.equal(extraPriceFieldRes.status, 400);

    // 5. With confirmed DB pricing and stock, backend computes authoritative subtotal
    await ProductVariant.findByIdAndUpdate(chocolate._id, {
      pricingStatus: "confirmed",
      sellingPrice: 1150,
      availabilityStatus: "in_stock",
      stockQuantity: 5,
    });
    await ProductVariant.findByIdAndUpdate(kesar._id, {
      pricingStatus: "confirmed",
      sellingPrice: 1200,
      availabilityStatus: "in_stock",
      stockQuantity: 3,
    });

    const validCheckoutRes = await fetch(`${baseUrl}/checkout/validate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: cookiesA,
      },
      body: JSON.stringify({
        addressId,
        items: [
          { variantId: chocolate._id.toString(), quantity: 2 },
          { variantId: kesar._id.toString(), quantity: 1 },
        ],
      }),
    });
    assert.equal(validCheckoutRes.status, 200);
    const validJson = (await validCheckoutRes.json()) as {
      data: {
        pricing: {
          totalPacks: number;
          mrpTotal: number;
          subtotal: number;
          savingsTotal: number;
          shippingCharge: number | null;
          pricingAuthority: string;
        };
        shipping: { status: string };
        orderCreationAllowed: boolean;
      };
    };

    assert.equal(validJson.data.pricing.totalPacks, 3);
    assert.equal(validJson.data.pricing.subtotal, 3500);
    assert.equal(validJson.data.pricing.mrpTotal, 3937.5);
    assert.equal(validJson.data.pricing.savingsTotal, 437.5);
    assert.equal(validJson.data.pricing.shippingCharge, null);
    assert.equal(validJson.data.pricing.pricingAuthority, "server");
    assert.equal(validJson.data.shipping.status, "pending_integration");
    assert.equal(validJson.data.orderCreationAllowed, false);

    // 6. Quantity exceeding stock rejected with 409
    const overStockRes = await fetch(`${baseUrl}/checkout/validate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: cookiesA,
      },
      body: JSON.stringify({
        addressId,
        items: [{ variantId: kesar._id.toString(), quantity: 4 }],
      }),
    });
    assert.equal(overStockRes.status, 409);
  });
});
