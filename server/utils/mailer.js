import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import nodemailer from "nodemailer";
import { isRealEnvValue } from "./env.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOGO_CID = "astro-brand-logo";

function resolveBrandLogoPath() {
  const candidates = [
    path.resolve(__dirname, "../assets/logo.png"),
    path.resolve(__dirname, "../../src/assets/images/brand/Logo-New.png"),
    path.resolve(__dirname, "../../public/favicon.png")
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isSmtpConfigured() {
  return Boolean(
    isRealEnvValue(process.env.SMTP_HOST) &&
      isRealEnvValue(process.env.SMTP_USER) &&
      isRealEnvValue(process.env.SMTP_PASS)
  );
}

function buildOtpEmailHtml({ otp, label, hasInlineLogo }) {
  const safeOtp = escapeHtml(String(otp || "").trim());
  const safeLabel = escapeHtml(label || "Login Verification");
  const spacedDigits = safeOtp.split("").join(" ");
  const storeUrl = "https://astrologicalsolutions.in";
  const supportEmail = "support@astrologicalsolutions.in";
  const sellerGstin = escapeHtml(process.env.INVOICE_SELLER_GSTIN || "09DABPS4125L1ZE");
  const sellerAddress = escapeHtml(
    process.env.INVOICE_SELLER_ADDRESS || "Shiva Aangan, Bachan Singh Colony, Lane No. 9, Muzaffarnagar, UP 251001"
  );

  const logoBlock = hasInlineLogo
    ? `<img src="cid:${LOGO_CID}" alt="AstroLogical Solutions" width="128" height="128" style="display:block;margin:0 auto;width:128px;height:128px;object-fit:contain;border:0;outline:none;text-decoration:none;" />`
    : `<div style="font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:700;letter-spacing:2px;color:#8E5C15;text-transform:uppercase;">AstroLogical Solutions&#8482;</div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light" />
  <title>${safeOtp} &bull; AstroLogical Solutions Verification</title>
</head>
<body style="margin:0;padding:0;background-color:#F3EDE2;font-family:'Segoe UI',Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;color:#1D1710;">
  <!-- Hidden Preheader -->
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">
    Your 6-digit AstroLogical Solutions verification code (${safeOtp}) is valid for 10 minutes.
  </div>

  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F3EDE2;padding:32px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:580px;background-color:#FFFFFF;border:1px solid #E2D3B7;border-radius:16px;overflow:hidden;box-shadow:0 14px 36px rgba(34,24,12,0.08);">
          <!-- Top Sacred Gold Bar -->
          <tr>
            <td style="height:5px;background:linear-gradient(90deg,#8D5B14 0%,#D8AE52 50%,#8D5B14 100%);background-color:#C6973B;font-size:0;line-height:0;">&nbsp;</td>
          </tr>

          <!-- Luminous Brand Header -->
          <tr>
            <td align="center" style="background-color:#FCF8F0;padding:28px 28px 20px;border-bottom:1px solid #EDE2CE;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center">
                <tr>
                  <td align="center" style="background-color:#FFFFFF;border:1px solid #E6D4B0;border-radius:18px;padding:12px 22px;box-shadow:0 4px 16px rgba(141,91,20,0.08);">
                    ${logoBlock}
                  </td>
                </tr>
              </table>
              <div style="margin-top:14px;font-size:11px;font-weight:700;letter-spacing:2.4px;text-transform:uppercase;color:#8E5C15;">
                Vedic Sanctuary &bull; Namastubhyam&#8482;
              </div>
            </td>
          </tr>

          <!-- Main Content -->
          <tr>
            <td style="padding:32px 32px 24px;background-color:#FFFFFF;">
              <div style="text-align:center;margin-bottom:16px;">
                <span style="display:inline-block;padding:5px 14px;border:1px solid #DFC690;border-radius:4px;background-color:#FBF6EA;font-size:11px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:#7D4F10;">
                  ${safeLabel}
                </span>
              </div>

              <h1 style="margin:0 0 10px;text-align:center;font-family:Georgia,'Times New Roman',serif;font-size:24px;line-height:1.3;font-weight:700;color:#1D1710;">
                Namaste, Sacred Verification Code
              </h1>
              <p style="margin:0 0 24px;text-align:center;font-size:14.5px;line-height:1.6;color:#5A4E41;">
                Use the one-time security code below to complete your <strong style="color:#1D1710;">${safeLabel}</strong> on AstroLogical Solutions&#8482;.
              </p>

              <!-- Golden OTP Vault -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 22px;">
                <tr>
                  <td align="center" style="background-color:#19140F;border:2px solid #C89B3C;border-radius:12px;padding:24px 18px;">
                    <div style="font-size:10px;font-weight:600;letter-spacing:2.2px;text-transform:uppercase;color:#DFBA6B;margin-bottom:10px;">
                      One-Time Password
                    </div>
                    <div style="font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:36px;line-height:1.15;font-weight:700;letter-spacing:9px;color:#FFF8E7;text-align:center;user-select:all;">
                      ${spacedDigits}
                    </div>
                    <div style="margin-top:12px;font-size:12px;color:#CBBBA0;">
                      Valid for <strong style="color:#F6E3B4;">10 minutes</strong> &bull; Single-use only
                    </div>
                  </td>
                </tr>
              </table>

              <!-- Security Note -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td style="background-color:#FBF7EE;border-left:3px solid #B8862D;border-radius:6px;padding:12px 15px;">
                    <p style="margin:0;font-size:12.5px;line-height:1.55;color:#5D5144;">
                      <strong style="color:#3A2E21;">Security Reminder:</strong> Never share this OTP with anyone. AstroLogical Solutions&#8482; will never call or message asking for your verification code. If you didn&rsquo;t request this sign-in, you can safely ignore this email.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#19140F;padding:22px 28px;text-align:center;border-top:2px solid #C89B3C;">
              <div style="font-family:Georgia,'Times New Roman',serif;font-size:15px;font-weight:700;letter-spacing:0.6px;color:#F3DCA2;margin-bottom:6px;">
                AstroLogical Solutions&#8482;
              </div>
              <div style="font-size:12px;line-height:1.6;color:#C8BBA6;margin-bottom:10px;">
                Energized Rudraksha &bull; Natural Shankh &bull; Authentic Vastu &amp; Pooja Essentials
              </div>
              <div style="font-size:11px;line-height:1.6;color:#9F927E;">
                ${sellerAddress}<br />
                GSTIN: <span style="color:#DFBA6B;">${sellerGstin}</span> &bull;
                <a href="mailto:${supportEmail}" style="color:#DFBA6B;text-decoration:none;">${supportEmail}</a> &bull;
                <a href="${storeUrl}" style="color:#DFBA6B;text-decoration:none;">astrologicalsolutions.in</a>
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function sendTransactionalEmail(options) {
  if (!isSmtpConfigured()) {
    return { ok: false, error: "SMTP is not configured on the server." };
  }
  const host = process.env.SMTP_HOST.trim();
  const port = Number(process.env.SMTP_PORT || (host.includes("gmail") ? 587 : 465));
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE.toLowerCase() === "true" : port === 465;
  const user = process.env.SMTP_USER.trim();
  const pass = process.env.SMTP_PASS.trim();
  const from = isRealEnvValue(process.env.SMTP_FROM)
    ? process.env.SMTP_FROM.trim()
    : `"AstroLogical Solutions" <${user}>`;

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass }
    });
    await transporter.sendMail({
      from,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html,
      attachments: Array.isArray(options.attachments) ? options.attachments : undefined
    });
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "SMTP delivery failed."
    };
  }
}

async function sendOtpEmail(toEmail, otp, label = "Login Verification") {
  const logoPath = resolveBrandLogoPath();
  const attachments = logoPath
    ? [
        {
          filename: "astrological-solutions-logo.png",
          path: logoPath,
          cid: LOGO_CID,
          contentDisposition: "inline"
        }
      ]
    : undefined;

  return sendTransactionalEmail({
    to: toEmail,
    subject: `${otp} is your AstroLogical Solutions ${label} OTP`,
    text: `Namaste!

Your 6-digit verification OTP for AstroLogical Solutions (${label}) is: ${otp}

This code is valid for 10 minutes. Never share this OTP with anyone.

— AstroLogical Solutions™
https://astrologicalsolutions.in | support@astrologicalsolutions.in`,
    html: buildOtpEmailHtml({
      otp,
      label,
      hasInlineLogo: Boolean(logoPath)
    }),
    attachments
  });
}

export {
  buildOtpEmailHtml,
  isSmtpConfigured,
  resolveBrandLogoPath,
  sendOtpEmail,
  sendTransactionalEmail
};
