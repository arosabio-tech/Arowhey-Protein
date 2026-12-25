import { Document, Model, Schema, Types, model, models } from "mongoose";

export type OtpPurpose = "registration" | "password_reset";

export interface IOtpVerification {
  userId: Types.ObjectId | null;
  email: string;
  purpose: OtpPurpose;
  otpHash: string;
  expiresAt: Date;
  attempts: number;
  maxAttempts: number;
  lastSentAt: Date;
  verifiedAt: Date | null;
  consumedAt: Date | null;
}

export interface OtpVerificationDocument extends IOtpVerification, Document {
  createdAt: Date;
  updatedAt: Date;
}

const otpVerificationSchema = new Schema<OtpVerificationDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    email: {
      type: String,
      required: [true, "Email address is required"],
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please provide a valid email address"],
    },
    purpose: {
      type: String,
      enum: ["registration", "password_reset"],
      required: [true, "OTP purpose is required"],
    },
    otpHash: {
      type: String,
      required: [true, "OTP hash is required"],
      select: false,
    },
    expiresAt: {
      type: Date,
      required: [true, "OTP expiration is required"],
    },
    attempts: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    maxAttempts: {
      type: Number,
      required: true,
      default: 5,
      min: 1,
    },
    lastSentAt: {
      type: Date,
      required: [true, "Last sent timestamp is required"],
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    consumedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// MongoDB background TTL index automatically removes expired OTP records
otpVerificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
// Prevent multiple simultaneous active (unconsumed) challenges for the same email & purpose
otpVerificationSchema.index(
  { email: 1, purpose: 1 },
  {
    unique: true,
    partialFilterExpression: { consumedAt: null },
  },
);
otpVerificationSchema.index({ email: 1, purpose: 1, createdAt: -1 });

export const OtpVerification: Model<OtpVerificationDocument> =
  (models.OtpVerification as Model<OtpVerificationDocument> | undefined) ??
  model<OtpVerificationDocument>("OtpVerification", otpVerificationSchema);
