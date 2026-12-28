import nodemailer from "nodemailer";
import { isRealEnvValue } from "./env.js";
function isSmtpConfigured() {
  return Boolean(
    isRealEnvValue(process.env.SMTP_HOST) && isRealEnvValue(process.env.SMTP_USER) && isRealEnvValue(process.env.SMTP_PASS)
  );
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
  const from = isRealEnvValue(process.env.SMTP_FROM) ? process.env.SMTP_FROM.trim() : `"AstroLogical Solutions" <${user}>`;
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
      html: options.html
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
  return sendTransactionalEmail({
    to: toEmail,
    subject: `${otp} is your AstroLogical Solutions ${label} OTP`,
    text: `Namaste!

Your 6-digit verification OTP for AstroLogical Solutions is: ${otp}

This code is valid for 10 minutes. Do not share it with anyone.

— AstroLogical Solutions`,
    html: `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e6dfd5; border-radius: 12px; background: #fbf9f5; color: #1f1b16;">
        <h2 style="margin: 0 0 8px; color: #8c5a12; font-size: 20px;">AstroLogical Solutions</h2>
        <p style="margin: 0 0 18px; color: #5c5349; font-size: 14px;">Namaste! Use the verification code below for ${label}:</p>
        <div style="background: #ffffff; border: 1px dashed #c89d54; border-radius: 10px; padding: 16px; text-align: center; margin-bottom: 18px;">
          <span style="font-family: monospace; font-size: 32px; font-weight: 700; letter-spacing: 6px; color: #1f1b16;">${otp}</span>
        </div>
        <p style="margin: 0; color: #6e655c; font-size: 12px;">Valid for 10 minutes. Never share this OTP with anyone.</p>
      </div>
    `
  });
}
export {
  isSmtpConfigured,
  sendOtpEmail,
  sendTransactionalEmail
};
