import { getDatabaseStatus, isDatabaseReady } from "../config/database";
import { env } from "../config/env";

export interface LivenessStatus {
  status: "ok";
  environment: string;
  uptimeSeconds: number;
  timestamp: string;
}

export interface HealthStatus extends LivenessStatus {
  status: "ok";
  database: {
    status: string;
    ready: boolean;
  };
}

export interface ReadinessStatus {
  status: "ready" | "not_ready";
  timestamp: string;
  database: {
    status: string;
    ready: boolean;
  };
}

export function getLivenessStatus(): LivenessStatus {
  return {
    status: "ok",
    environment: env.NODE_ENV,
    uptimeSeconds: Number(process.uptime().toFixed(2)),
    timestamp: new Date().toISOString(),
  };
}

export async function getReadinessStatus(): Promise<ReadinessStatus> {
  const ready = await isDatabaseReady();
  return {
    status: ready ? "ready" : "not_ready",
    timestamp: new Date().toISOString(),
    database: {
      status: getDatabaseStatus(),
      ready,
    },
  };
}

export async function getHealthStatus(): Promise<HealthStatus & { ready: boolean }> {
  const ready = await isDatabaseReady();
  return {
    ...getLivenessStatus(),
    ready,
    database: {
      status: getDatabaseStatus(),
      ready,
    },
  };
}
