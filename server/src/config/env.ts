import crypto from "node:crypto";
import path from "node:path";
import dotenv from "dotenv";
import { z } from "zod";

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const optionalNonEmptyString = z
  .string()
  .trim()
  .optional()
  .transform((val) => (val && val.length > 0 ? val : undefined));

const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().positive().default(5000),
    MONGODB_URI: optionalNonEmptyString,
    TEST_MONGODB_URI: optionalNonEmptyString,
    CORS_ORIGIN: z.string().trim().min(1).default("http://localhost:3000"),
    RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(15 * 60 * 1000),
    RATE_LIMIT_MAX: z.coerce.number().int().positive().default(100),
    AUTH_RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(15 * 60 * 1000),
    AUTH_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(30),
    JWT_ACCESS_SECRET: optionalNonEmptyString,
    JWT_REFRESH_SECRET: optionalNonEmptyString,
    JWT_ACCESS_EXPIRES_IN: z.string().trim().min(1).default("15m"),
    JWT_REFRESH_EXPIRES_IN: z.string().trim().min(1).default("7d"),
    BREVO_API_KEY: optionalNonEmptyString,
    BREVO_SENDER_EMAIL: optionalNonEmptyString.refine(
      (val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      "BREVO_SENDER_EMAIL must be a valid email address",
    ),
    BREVO_SENDER_NAME: z.string().trim().min(1).default("AROWHEY++"),
    OTP_EXPIRY_MINUTES: z.coerce.number().int().min(1).max(30).default(5),
    OTP_RESEND_COOLDOWN_SECONDS: z.coerce.number().int().min(10).max(600).default(60),
    OTP_MAX_ATTEMPTS: z.coerce.number().int().min(1).max(10).default(5),
    OTP_HASH_SECRET: optionalNonEmptyString,
    FRONTEND_URL: z.string().trim().min(1).default("http://localhost:3000"),
  })
  .superRefine((data, ctx) => {
    if (data.NODE_ENV === "production") {
      if (!data.MONGODB_URI) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["MONGODB_URI"],
          message: "MONGODB_URI is required when NODE_ENV is production",
        });
      }
      if (!data.JWT_ACCESS_SECRET || data.JWT_ACCESS_SECRET.length < 32) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["JWT_ACCESS_SECRET"],
          message: "JWT_ACCESS_SECRET (min 32 chars) is required in production",
        });
      }
      if (!data.JWT_REFRESH_SECRET || data.JWT_REFRESH_SECRET.length < 32) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["JWT_REFRESH_SECRET"],
          message: "JWT_REFRESH_SECRET (min 32 chars) is required in production",
        });
      }
      if (!data.BREVO_API_KEY) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["BREVO_API_KEY"],
          message: "BREVO_API_KEY is required when NODE_ENV is production",
        });
      }
      if (!data.BREVO_SENDER_EMAIL) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["BREVO_SENDER_EMAIL"],
          message: "BREVO_SENDER_EMAIL is required when NODE_ENV is production",
        });
      }
    }
  });

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error("Invalid environment configuration:", parsedEnv.error.flatten().fieldErrors);
  process.exit(1);
}

const rawEnv = parsedEnv.data;

if (rawEnv.NODE_ENV !== "production" && (!rawEnv.JWT_ACCESS_SECRET || !rawEnv.JWT_REFRESH_SECRET)) {
  console.warn(
    "JWT secrets are not set in server/.env; using ephemeral in-memory secrets for this process.",
  );
}

const jwtAccessSecret =
  rawEnv.JWT_ACCESS_SECRET ?? crypto.randomBytes(48).toString("hex");
const jwtRefreshSecret =
  rawEnv.JWT_REFRESH_SECRET ?? crypto.randomBytes(48).toString("hex");

export const env = {
  ...rawEnv,
  JWT_ACCESS_SECRET: jwtAccessSecret,
  JWT_REFRESH_SECRET: jwtRefreshSecret,
  OTP_HASH_SECRET:
    rawEnv.OTP_HASH_SECRET ??
    crypto
      .createHash("sha256")
      .update(`${jwtAccessSecret}:${jwtRefreshSecret}:otp`)
      .digest("hex"),
};
