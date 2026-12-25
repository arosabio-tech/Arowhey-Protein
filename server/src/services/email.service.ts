import { BrevoClient } from "@getbrevo/brevo";
import { env } from "../config/env";
import {
  buildPasswordResetOtpEmail,
  buildRegistrationOtpEmail,
} from "../templates/otpEmails";
import { ApiError } from "../utils/ApiError";

export interface TransactionalEmailRequest {
  sender: {
    email: string;
    name: string;
  };
  to: Array<{
    email: string;
    name: string;
  }>;
  subject: string;
  htmlContent: string;
  textContent: string;
}

export type EmailTransport = (
  payload: TransactionalEmailRequest,
) => Promise<{ messageId?: string }>;

let customTestTransport: EmailTransport | null = null;
let cachedBrevoClient: BrevoClient | null = null;
let cachedApiKey: string | undefined;

export function setEmailTransportForTests(transport: EmailTransport | null): void {
  customTestTransport = transport;
}

export function isBrevoConfigured(): boolean {
  return Boolean(env.BREVO_API_KEY && env.BREVO_SENDER_EMAIL);
}

function getBrevoClient(): BrevoClient {
  if (!env.BREVO_API_KEY) {
    throw new ApiError(
      503,
      "Email delivery service is not configured. Please try again later.",
    );
  }

  if (!cachedBrevoClient || cachedApiKey !== env.BREVO_API_KEY) {
    cachedBrevoClient = new BrevoClient({
      apiKey: env.BREVO_API_KEY,
      timeoutInSeconds: 10,
      maxRetries: 2,
    });
    cachedApiKey = env.BREVO_API_KEY;
  }

  return cachedBrevoClient;
}

async function dispatchTransactionalEmail(
  params: Omit<TransactionalEmailRequest, "sender">,
): Promise<void> {
  const senderEmail = env.BREVO_SENDER_EMAIL;
  const senderName = env.BREVO_SENDER_NAME;

  if (customTestTransport) {
    try {
      await customTestTransport({
        sender: {
          email: senderEmail ?? "no-reply@arowhey.test",
          name: senderName,
        },
        ...params,
      });
      return;
    } catch {
      console.error("[email.service] Failed to deliver transactional email via test transport.");
      throw new ApiError(
        502,
        "Unable to send verification email right now. Please try again shortly.",
      );
    }
  }

  if (!isBrevoConfigured() || !senderEmail) {
    console.error(
      "[email.service] Transactional email aborted: BREVO_API_KEY or BREVO_SENDER_EMAIL is missing.",
    );
    throw new ApiError(
      503,
      "Email verification service is currently unavailable. Please try again later.",
    );
  }

  const client = getBrevoClient();

  try {
    await client.transactionalEmails.sendTransacEmail({
      sender: {
        email: senderEmail,
        name: senderName,
      },
      to: params.to,
      subject: params.subject,
      htmlContent: params.htmlContent,
      textContent: params.textContent,
    });
  } catch (error) {
    // Log sanitized status only — never log API keys, headers, or OTP values
    const statusInfo =
      typeof error === "object" &&
      error !== null &&
      "statusCode" in error &&
      typeof (error as { statusCode?: unknown }).statusCode === "number"
        ? ` (status ${(error as { statusCode: number }).statusCode})`
        : "";
    console.error(`[email.service] Brevo sendTransacEmail failed${statusInfo}.`);

    throw new ApiError(
      502,
      "Unable to send verification email right now. Please try again shortly.",
    );
  }
}

export async function sendRegistrationOtpEmail(params: {
  toEmail: string;
  fullName: string;
  otp: string;
  expiryMinutes: number;
}): Promise<void> {
  const template = buildRegistrationOtpEmail({
    fullName: params.fullName,
    otp: params.otp,
    expiryMinutes: params.expiryMinutes,
  });

  await dispatchTransactionalEmail({
    to: [{ email: params.toEmail, name: params.fullName }],
    subject: template.subject,
    htmlContent: template.htmlContent,
    textContent: template.textContent,
  });
}

export async function sendPasswordResetOtpEmail(params: {
  toEmail: string;
  fullName: string;
  otp: string;
  expiryMinutes: number;
}): Promise<void> {
  const template = buildPasswordResetOtpEmail({
    fullName: params.fullName,
    otp: params.otp,
    expiryMinutes: params.expiryMinutes,
  });

  await dispatchTransactionalEmail({
    to: [{ email: params.toEmail, name: params.fullName }],
    subject: template.subject,
    htmlContent: template.htmlContent,
    textContent: template.textContent,
  });
}
