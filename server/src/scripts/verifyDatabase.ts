import mongoose from "mongoose";
import {
  connectDatabase,
  disconnectDatabase,
  getDatabaseStatus,
  isDatabaseReady,
} from "../config/database";
import { env } from "../config/env";

const REDACT_URI_PATTERN = /mongodb(?:\+srv)?:\/\/[^\s'"]+/gi;

function sanitizeErrorMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : "Unknown database connection error";
  return raw.replace(REDACT_URI_PATTERN, "[REDACTED_MONGODB_URI]");
}

function extractExplicitDatabaseName(mongoUri: string): string {
  let parsed: URL;
  try {
    parsed = new URL(mongoUri);
  } catch {
    throw new Error("MONGODB_URI is not a valid MongoDB connection URI.");
  }

  if (parsed.protocol !== "mongodb:" && parsed.protocol !== "mongodb+srv:") {
    throw new Error("MONGODB_URI must use mongodb:// or mongodb+srv:// protocol.");
  }

  const dbName = parsed.pathname.replace(/^\/+/, "").split("/")[0]?.trim() ?? "";
  if (!dbName) {
    throw new Error(
      "MONGODB_URI must explicitly include a target database name in its path (for example: /<database_name>).",
    );
  }

  return dbName;
}

async function verifyDatabaseConnection(): Promise<void> {
  if (!env.MONGODB_URI) {
    console.error("MONGODB_URI is not configured in server/.env.");
    process.exitCode = 1;
    return;
  }

  let expectedDbName: string;
  try {
    expectedDbName = extractExplicitDatabaseName(env.MONGODB_URI);
  } catch (error) {
    console.error(`Invalid MONGODB_URI configuration: ${sanitizeErrorMessage(error)}`);
    process.exitCode = 1;
    return;
  }

  try {
    await connectDatabase(env.MONGODB_URI);
    const ready = await isDatabaseReady();
    const status = getDatabaseStatus();
    const actualDbName = mongoose.connection.name || expectedDbName;

    console.info(`Database connection status: ${status}`);
    console.info(`Database readiness ping: ${ready ? "ok" : "failed"}`);
    console.info(`Confirmed database name: ${actualDbName}`);

    if (!ready) {
      process.exitCode = 1;
    }
  } catch (error) {
    console.error(`Database verification failed: ${sanitizeErrorMessage(error)}`);
    process.exitCode = 1;
  } finally {
    try {
      await disconnectDatabase();
    } catch (disconnectError) {
      console.error(`Database disconnect failed: ${sanitizeErrorMessage(disconnectError)}`);
      process.exitCode = 1;
    }
  }
}

void verifyDatabaseConnection();
