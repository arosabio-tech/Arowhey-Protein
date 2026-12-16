import mongoose from "mongoose";

const CONNECTION_STATES: Record<number, string> = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

let listenersRegistered = false;

function registerConnectionListeners(): void {
  if (listenersRegistered) {
    return;
  }

  mongoose.connection.on("error", (error) => {
    console.error("MongoDB connection error:", error);
  });

  mongoose.connection.on("disconnected", () => {
    console.warn("MongoDB disconnected");
  });

  listenersRegistered = true;
}

export function getDatabaseStatus(): string {
  return CONNECTION_STATES[mongoose.connection.readyState] ?? "unknown";
}

export async function isDatabaseReady(): Promise<boolean> {
  if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
    return false;
  }

  try {
    await mongoose.connection.db.admin().ping();
    return true;
  } catch {
    return false;
  }
}

export async function connectDatabase(mongoUri?: string): Promise<void> {
  if (!mongoUri) {
    console.warn("MONGODB_URI is not set. Skipping database connection during startup.");
    return;
  }

  registerConnectionListeners();
  mongoose.set("strictQuery", true);

  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 5000,
  });

  console.info(`Connected to MongoDB (database: ${mongoose.connection.name})`);
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    console.info("Disconnected from MongoDB");
  }
}
