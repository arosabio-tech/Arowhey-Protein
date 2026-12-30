import assert from "node:assert/strict";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { describe, it } from "node:test";
import cors from "cors";
import express from "express";
import { createApp } from "../src/app";
import { env } from "../src/config/env";
import { csrfOriginGuard } from "../src/middleware/auth";
import { errorHandler } from "../src/middleware/errorHandler";
import { apiRateLimiter } from "../src/middleware/rateLimiter";
import {
  clearAuthCookies,
  clearResetAuthCookie,
  getAuthCookieOptions,
  setAuthCookies,
  setResetAuthCookie,
} from "../src/utils/auth";
import { normalizeOrigin, parseAllowedOrigins } from "../src/utils/origins";

async function withServer(
  app: express.Application,
  fn: (baseUrl: string) => Promise<void>,
): Promise<void> {
  const server = http.createServer(app);
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve());
  });

  try {
    const address = server.address() as AddressInfo;
    await fn(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  }
}

describe("Production Cross-Origin Auth, CSRF Origin Guard, Cookies & Proxy", () => {
  it("normalizes trusted origins safely and rejects wildcards or non-HTTP(S) schemes", () => {
    assert.equal(
      normalizeOrigin(" https://arowhey-protein.vercel.app/ "),
      "https://arowhey-protein.vercel.app",
    );
    assert.equal(
      normalizeOrigin("https://arowhey-protein.vercel.app/login?next=/account"),
      "https://arowhey-protein.vercel.app",
    );
    assert.equal(normalizeOrigin("*"), null);
    assert.equal(normalizeOrigin("https://*.vercel.app"), null);
    assert.equal(normalizeOrigin("null"), null);
    assert.equal(normalizeOrigin("ftp://example.com"), null);
    assert.equal(normalizeOrigin("https://user:pass@example.com"), null);

    assert.deepEqual(
      parseAllowedOrigins(
        "https://arowhey-protein.vercel.app/, *, http://localhost:3000",
        "https://arowhey-protein.vercel.app",
      ),
      ["https://arowhey-protein.vercel.app", "http://localhost:3000"],
    );
  });

  it("enforces exact origin allowlist with cross-site Fetch Metadata and Referer fallback", async () => {
    const prevCorsOrigin = env.CORS_ORIGIN;
    const prevFrontendUrl = env.FRONTEND_URL;

    env.CORS_ORIGIN = "https://arowhey-protein.vercel.app/";
    env.FRONTEND_URL = "https://arowhey-protein.vercel.app/";

    try {
      const app = express();
      const allowedOrigins = parseAllowedOrigins(env.CORS_ORIGIN);
      app.use(
        cors({
          origin: allowedOrigins.length > 0 ? allowedOrigins : false,
          credentials: true,
        }),
      );
      app.post("/test-csrf", csrfOriginGuard, (_req, res) => {
        res.status(200).json({ ok: true });
      });
      app.use(errorHandler);

      await withServer(app, async (baseUrl) => {
        // 1. Trusted Vercel Origin + Sec-Fetch-Site: cross-site -> allowed + exact CORS headers
        const allowedCrossSiteRes = await fetch(`${baseUrl}/test-csrf`, {
          method: "POST",
          headers: {
            Origin: "https://arowhey-protein.vercel.app",
            "Sec-Fetch-Site": "cross-site",
          },
        });
        assert.equal(allowedCrossSiteRes.status, 200);
        assert.equal(
          allowedCrossSiteRes.headers.get("access-control-allow-origin"),
          "https://arowhey-protein.vercel.app",
        );
        assert.equal(
          allowedCrossSiteRes.headers.get("access-control-allow-credentials"),
          "true",
        );

        // 2. Untrusted Origin rejected (even without cross-site header, and with it)
        const untrustedOriginRes = await fetch(`${baseUrl}/test-csrf`, {
          method: "POST",
          headers: {
            Origin: "https://evil.example",
            "Sec-Fetch-Site": "cross-site",
          },
        });
        assert.equal(untrustedOriginRes.status, 403);
        assert.equal(
          untrustedOriginRes.headers.get("access-control-allow-origin"),
          null,
        );

        const opaqueOriginRes = await fetch(`${baseUrl}/test-csrf`, {
          method: "POST",
          headers: { Origin: "null" },
        });
        assert.equal(opaqueOriginRes.status, 403);

        // 3. Missing both Origin and Referer rejected
        const missingHeadersRes = await fetch(`${baseUrl}/test-csrf`, {
          method: "POST",
        });
        assert.equal(missingHeadersRes.status, 403);

        // 4. Trusted Referer fallback allowed when Origin is absent
        const trustedRefererRes = await fetch(`${baseUrl}/test-csrf`, {
          method: "POST",
          headers: {
            Referer: "https://arowhey-protein.vercel.app/login?next=/checkout",
            "Sec-Fetch-Site": "cross-site",
          },
        });
        assert.equal(trustedRefererRes.status, 200);

        // 5. Untrusted / malformed Referer rejected when Origin is absent
        const untrustedRefererRes = await fetch(`${baseUrl}/test-csrf`, {
          method: "POST",
          headers: { Referer: "https://evil.example/form" },
        });
        assert.equal(untrustedRefererRes.status, 403);

        const invalidRefererRes = await fetch(`${baseUrl}/test-csrf`, {
          method: "POST",
          headers: { Referer: "not-a-valid-url" },
        });
        assert.equal(invalidRefererRes.status, 403);
      });

      // Verify full createApp() CORS preflight + CSRF rejection on real /api/v1/auth/login route
      const prodApp = createApp();
      await withServer(prodApp, async (baseUrl) => {
        const preflightRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
          method: "OPTIONS",
          headers: {
            Origin: "https://arowhey-protein.vercel.app",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
          },
        });
        assert.ok(preflightRes.status === 200 || preflightRes.status === 204);
        assert.equal(
          preflightRes.headers.get("access-control-allow-origin"),
          "https://arowhey-protein.vercel.app",
        );
        assert.equal(
          preflightRes.headers.get("access-control-allow-credentials"),
          "true",
        );

        const loginMissingOriginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: "user@example.com", password: "Password123" }),
        });
        assert.equal(loginMissingOriginRes.status, 403);

        const loginUntrustedOriginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Origin: "https://evil.example",
            "Sec-Fetch-Site": "cross-site",
          },
          body: JSON.stringify({ email: "user@example.com", password: "Password123" }),
        });
        assert.equal(loginUntrustedOriginRes.status, 403);
      });
    } finally {
      env.CORS_ORIGIN = prevCorsOrigin;
      env.FRONTEND_URL = prevFrontendUrl;
    }
  });

  it("sets and clears HttpOnly cookies with SameSite=None; Secure in production and SameSite=Lax in development", async () => {
    assert.deepEqual(getAuthCookieOptions(true), {
      httpOnly: true,
      sameSite: "none",
      secure: true,
    });
    assert.deepEqual(getAuthCookieOptions(false), {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
    });

    const app = express();
    app.post("/set-cookies", (_req, res) => {
      setAuthCookies(res, "access-jwt-sample", "refresh-jwt-sample");
      setResetAuthCookie(res, "reset-token-sample");
      res.status(200).json({ ok: true });
    });
    app.post("/clear-cookies", (_req, res) => {
      clearAuthCookies(res);
      clearResetAuthCookie(res);
      res.status(200).json({ ok: true });
    });

    const prevNodeEnv = env.NODE_ENV;
    try {
      await withServer(app, async (baseUrl) => {
        // Production cookies
        env.NODE_ENV = "production";
        const prodSetRes = await fetch(`${baseUrl}/set-cookies`, { method: "POST" });
        const prodSetCookies = prodSetRes.headers.getSetCookie();
        assert.equal(prodSetCookies.length, 3);
        for (const cookie of prodSetCookies) {
          assert.match(cookie, /HttpOnly/i);
          assert.match(cookie, /SameSite=None/i);
          assert.match(cookie, /;\s*Secure/i);
        }
        assert.match(prodSetCookies[0], /arowhey_access_token=.*Path=\//);
        assert.match(prodSetCookies[1], /arowhey_refresh_token=.*Path=\/api\/v1\/auth/);
        assert.match(
          prodSetCookies[2],
          /arowhey_reset_auth=.*Path=\/api\/v1\/auth\/reset-password/,
        );

        const prodClearRes = await fetch(`${baseUrl}/clear-cookies`, { method: "POST" });
        const prodClearCookies = prodClearRes.headers.getSetCookie();
        assert.equal(prodClearCookies.length, 3);
        for (const cookie of prodClearCookies) {
          assert.match(cookie, /HttpOnly/i);
          assert.match(cookie, /SameSite=None/i);
          assert.match(cookie, /;\s*Secure/i);
        }
        assert.match(prodClearCookies[0], /arowhey_access_token=.*Path=\//);
        assert.match(prodClearCookies[1], /arowhey_refresh_token=.*Path=\/api\/v1\/auth/);
        assert.match(
          prodClearCookies[2],
          /arowhey_reset_auth=.*Path=\/api\/v1\/auth\/reset-password/,
        );

        // Development cookies
        env.NODE_ENV = "development";
        const devSetRes = await fetch(`${baseUrl}/set-cookies`, { method: "POST" });
        const devSetCookies = devSetRes.headers.getSetCookie();
        assert.equal(devSetCookies.length, 3);
        for (const cookie of devSetCookies) {
          assert.match(cookie, /HttpOnly/i);
          assert.match(cookie, /SameSite=Lax/i);
          assert.doesNotMatch(cookie, /;\s*Secure/i);
        }

        const devClearRes = await fetch(`${baseUrl}/clear-cookies`, { method: "POST" });
        const devClearCookies = devClearRes.headers.getSetCookie();
        assert.equal(devClearCookies.length, 3);
        for (const cookie of devClearCookies) {
          assert.match(cookie, /HttpOnly/i);
          assert.match(cookie, /SameSite=Lax/i);
          assert.doesNotMatch(cookie, /;\s*Secure/i);
        }
      });
    } finally {
      env.NODE_ENV = prevNodeEnv;
    }
  });

  it("configures trust proxy to 1 hop for Render and resolves forwarded client IPs safely for rate limiting", async () => {
    const prodApp = createApp();
    assert.equal(prodApp.get("trust proxy"), 1);

    // Also verify createApp() applies rate-limiter cleanly behind a Render X-Forwarded-For header
    await withServer(prodApp, async (baseUrl) => {
      const healthRes = await fetch(`${baseUrl}/api/v1/health/live`, {
        headers: { "X-Forwarded-For": "203.0.113.42" },
      });
      assert.equal(healthRes.status, 200);
      assert.ok(healthRes.headers.get("ratelimit") !== null || healthRes.headers.get("ratelimit-limit") !== null);
    });

    const proxyCheckApp = express();
    proxyCheckApp.set("trust proxy", prodApp.get("trust proxy"));
    let resolvedIp = "";
    proxyCheckApp.use("/api", apiRateLimiter);
    proxyCheckApp.get("/api/v1/proxy-ip-check", (req, res) => {
      resolvedIp = req.ip ?? "";
      res.status(200).json({ ip: resolvedIp });
    });

    await withServer(proxyCheckApp, async (baseUrl) => {
      const singleHopRes = await fetch(`${baseUrl}/api/v1/proxy-ip-check`, {
        headers: { "X-Forwarded-For": "203.0.113.42" },
      });
      assert.equal(singleHopRes.status, 200);
      assert.equal(resolvedIp, "203.0.113.42");

      const spoofAttemptRes = await fetch(`${baseUrl}/api/v1/proxy-ip-check`, {
        headers: { "X-Forwarded-For": "198.51.100.99, 203.0.113.77" },
      });
      assert.equal(spoofAttemptRes.status, 200);
      assert.equal(resolvedIp, "203.0.113.77");
    });
  });
});
