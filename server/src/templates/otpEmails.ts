function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export interface OtpEmailTemplateContent {
  subject: string;
  htmlContent: string;
  textContent: string;
}

function wrapBrandedEmailHtml(params: {
  title: string;
  greeting: string;
  intro: string;
  otp: string;
  expiryMinutes: number;
  securityNote: string;
  ignoreNote?: string;
}): string {
  const safeGreeting = escapeHtml(params.greeting);
  const safeTitle = escapeHtml(params.title);
  const safeIntro = escapeHtml(params.intro);
  const safeOtp = escapeHtml(params.otp);
  const safeSecurityNote = escapeHtml(params.securityNote);
  const safeIgnoreNote = params.ignoreNote ? escapeHtml(params.ignoreNote) : "";

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeTitle}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#E3F6FF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#02215C;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#E3F6FF;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:540px;background-color:#FFFFFF;border:1px solid #C8DCE8;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="background-color:#02215C;padding:24px 32px;text-align:left;">
                <p style="margin:0;font-size:22px;font-weight:800;letter-spacing:-0.02em;color:#FFFFFF;">
                  AROWHEY++
                </p>
                <p style="margin:4px 0 0 0;font-size:11px;font-weight:600;letter-spacing:0.18em;text-transform:uppercase;color:#43C6D4;">
                  Arosa Biotech Private Limited
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;">
                <h1 style="margin:0 0 12px 0;font-size:22px;line-height:1.3;font-weight:700;color:#02215C;">
                  ${safeTitle}
                </h1>
                <p style="margin:0 0 12px 0;font-size:15px;line-height:1.6;color:#37445C;">
                  ${safeGreeting}
                </p>
                <p style="margin:0 0 24px 0;font-size:15px;line-height:1.6;color:#37445C;">
                  ${safeIntro}
                </p>

                <div style="margin:0 0 24px 0;padding:20px;background-color:#E3F6FF;border:1px solid #43C6D4;border-radius:12px;text-align:center;">
                  <p style="margin:0 0 6px 0;font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#37445C;">
                    One-Time Verification Code
                  </p>
                  <p style="margin:0;font-family:'Courier New',Courier,monospace;font-size:34px;font-weight:800;letter-spacing:0.22em;color:#02215C;">
                    ${safeOtp}
                  </p>
                  <p style="margin:10px 0 0 0;font-size:13px;font-weight:600;color:#02215C;">
                    Expires in ${params.expiryMinutes} minutes
                  </p>
                </div>

                <p style="margin:0 0 10px 0;font-size:13px;line-height:1.6;color:#37445C;">
                  <strong>Security Notice:</strong> ${safeSecurityNote}
                </p>
                ${
                  safeIgnoreNote
                    ? `<p style="margin:0;font-size:13px;line-height:1.6;color:#37445C;">${safeIgnoreNote}</p>`
                    : ""
                }
              </td>
            </tr>
            <tr>
              <td style="background-color:#F6FBFE;border-top:1px solid #D9EAF4;padding:16px 32px;font-size:12px;line-height:1.5;color:#37445C;">
                AROWHEY++ · Protein for Every Body · Arosa Biotech Private Limited
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function buildRegistrationOtpEmail(params: {
  fullName: string;
  otp: string;
  expiryMinutes: number;
}): OtpEmailTemplateContent {
  const firstName = params.fullName.trim().split(/\s+/)[0] || "Customer";
  const subject = "Verify your AROWHEY++ account";
  const greeting = `Welcome to AROWHEY++, ${firstName}!`;
  const intro =
    "Thank you for creating your AROWHEY++ customer account. Please enter the 6-digit verification code below to verify your email address and activate your account.";
  const securityNote =
    "Never share this verification code with anyone. AROWHEY++ staff will never ask you for this OTP.";

  return {
    subject,
    htmlContent: wrapBrandedEmailHtml({
      title: "Verify your email",
      greeting,
      intro,
      otp: params.otp,
      expiryMinutes: params.expiryMinutes,
      securityNote,
      ignoreNote:
        "If you did not initiate this registration, you can safely ignore this email.",
    }),
    textContent: [
      "AROWHEY++ — Arosa Biotech Private Limited",
      "",
      greeting,
      intro,
      "",
      `Your 6-digit verification code: ${params.otp}`,
      `This code will expire in ${params.expiryMinutes} minutes.`,
      "",
      `Security Notice: ${securityNote}`,
      "If you did not initiate this registration, you can safely ignore this email.",
    ].join("\n"),
  };
}

export function buildPasswordResetOtpEmail(params: {
  fullName: string;
  otp: string;
  expiryMinutes: number;
}): OtpEmailTemplateContent {
  const firstName = params.fullName.trim().split(/\s+/)[0] || "Customer";
  const subject = "Your AROWHEY++ password reset code";
  const greeting = `Hello ${firstName},`;
  const intro =
    "We received a request to reset the password for your AROWHEY++ customer account. Use the 6-digit verification code below to authorize setting a new password.";
  const securityNote =
    "Never share this verification code with anyone. AROWHEY++ will never call or message you asking for your OTP.";
  const ignoreNote =
    "If you did not request this code, you can ignore this email and your password will remain unchanged.";

  return {
    subject,
    htmlContent: wrapBrandedEmailHtml({
      title: "Password reset verification code",
      greeting,
      intro,
      otp: params.otp,
      expiryMinutes: params.expiryMinutes,
      securityNote,
      ignoreNote,
    }),
    textContent: [
      "AROWHEY++ — Arosa Biotech Private Limited",
      "",
      greeting,
      intro,
      "",
      `Your 6-digit password reset code: ${params.otp}`,
      `This code will expire in ${params.expiryMinutes} minutes.`,
      "",
      `Security Notice: ${securityNote}`,
      ignoreNote,
    ].join("\n"),
  };
}
