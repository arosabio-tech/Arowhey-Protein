import { env } from "../src/config/env";

export interface ResolveTestMongoUriOptions {
  suiteDbName: string;
  testMongoUri?: string;
  prodMongoUri?: string;
}

const VALID_PROTOCOLS = new Set(["mongodb:", "mongodb+srv:"]);
const SAFE_TEST_DB_PATTERN = /^[a-z0-9_]+_test$/i;

/**
 * Resolves an isolated per-suite MongoDB connection URI strictly from
 * TEST_MONGODB_URI. Never falls back to MONGODB_URI, and refuses any URI that
 * matches or shares a database/Atlas cluster host with MONGODB_URI.
 */
export function resolveIsolatedTestMongoUri({
  suiteDbName,
  testMongoUri,
  prodMongoUri,
}: ResolveTestMongoUriOptions): string {
  const trimmedSuiteDb = suiteDbName.trim();
  if (!SAFE_TEST_DB_PATTERN.test(trimmedSuiteDb)) {
    throw new Error(
      `Invalid integration test database name "${suiteDbName}". Expected an isolated *_test database name.`,
    );
  }

  const rawTestUri = testMongoUri?.trim();
  if (!rawTestUri) {
    throw new Error(
      "TEST_MONGODB_URI must be configured with an isolated test MongoDB URI before running integration tests. Fallback to MONGODB_URI is strictly disabled.",
    );
  }

  let parsedTest: URL;
  try {
    parsedTest = new URL(rawTestUri);
  } catch {
    throw new Error("TEST_MONGODB_URI is not a valid MongoDB connection URI.");
  }

  if (!VALID_PROTOCOLS.has(parsedTest.protocol)) {
    throw new Error(
      `TEST_MONGODB_URI must use mongodb:// or mongodb+srv:// protocol (received ${parsedTest.protocol}).`,
    );
  }

  const rawProdUri = prodMongoUri?.trim();
  if (rawProdUri) {
    if (rawTestUri === rawProdUri) {
      throw new Error(
        "TEST_MONGODB_URI must not match MONGODB_URI. Configure a dedicated isolated test database.",
      );
    }

    try {
      const parsedProd = new URL(rawProdUri);
      const testDb = parsedTest.pathname.replace(/^\/+/, "").split("/")[0] || "";
      const prodDb = parsedProd.pathname.replace(/^\/+/, "").split("/")[0] || "";

      if (
        parsedTest.protocol === "mongodb+srv:" &&
        parsedProd.protocol === "mongodb+srv:" &&
        parsedTest.host === parsedProd.host
      ) {
        throw new Error(
          "TEST_MONGODB_URI must not point to the same mongodb+srv cluster host as MONGODB_URI.",
        );
      }

      if (parsedTest.host === parsedProd.host && testDb !== "" && testDb === prodDb) {
        throw new Error(
          `TEST_MONGODB_URI targets the same database ("${prodDb}") as MONGODB_URI. Point TEST_MONGODB_URI to an isolated *_test database.`,
        );
      }

      if (parsedTest.host === parsedProd.host && prodDb !== "" && trimmedSuiteDb === prodDb) {
        throw new Error(
          `Suite database name "${trimmedSuiteDb}" collides with MONGODB_URI database "${prodDb}".`,
        );
      }
    } catch (error) {
      if (error instanceof Error && error.message.includes("TEST_MONGODB_URI")) {
        throw error;
      }
      if (error instanceof Error && error.message.includes("collides")) {
        throw error;
      }
    }
  }

  parsedTest.pathname = `/${trimmedSuiteDb}`;
  return parsedTest.toString();
}

export function getIsolatedTestMongoUri(suiteDbName: string): string {
  return resolveIsolatedTestMongoUri({
    suiteDbName,
    testMongoUri: env.TEST_MONGODB_URI,
    prodMongoUri: env.MONGODB_URI,
  });
}
