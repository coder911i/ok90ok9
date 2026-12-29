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

function formatInr(amount) {
  const num = Number(amount || 0);
  return `&#8377;${num.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

function isSmtpConfigured() {
  return Boolean(
    isRealEnvValue(process.env.SMTP_HOST) &&
      isRealEnvValue(process.env.SMTP_USER) &&
      isRealEnvValue(process.env.SMTP_PASS)
  );
}

function buildBrandEmailShell({ preheader, title, badge, heading, introHtml, bodyHtml, hasInlineLogo }) {
  const storeUrl = "https://astrologicalsolutions.in";
  const supportEmail = "support@astrologicalsolutions.in";
  const sellerGstin = escapeHtml(process.env.INVOICE_SELLER_GSTIN || "09DABPS4125L1ZE");
  const sellerAddress = escapeHtml(
    process.env.INVOICE_SELLER_ADDRESS || "Shiva Aangan, Bachan Singh Colony, Lane No. 9, Muzaffarnagar, UP 251001"
  );

  const logoBlock = hasInlineLogo
    ? `<img src="cid:${LOGO_CID}" alt="AstroLogical Solutions" width="112" height="112" style="display:block;margin:0 auto;width:112px;height:112px;object-fit:contain;border:0;outline:none;text-decoration:none;" />`
    : `<div style="font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:700;letter-spacing:2px;color:#F6DE9F;text-transform:uppercase;">AstroLogical Solutions&#8482;</div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#EFE6D6;font-family:'Segoe UI',Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;color:#1D1710;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">
    ${escapeHtml(preheader)}
  </div>

  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:linear-gradient(180deg,#EAE0CD 0%,#F5EFE3 100%);background-color:#EFE6D6;padding:34px 14px;">
    <tr>
      <td align="center">
        <!-- Outer 3D Elevated Card -->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#FFFFFF;border:1px solid #DECAA3;border-bottom:4px solid #B7862E;border-radius:20px;overflow:hidden;box-shadow:0 22px 48px rgba(28,19,8,0.16),0 4px 12px rgba(141,91,20,0.10);">
          <!-- Top 3D Metallic Gold Bevel -->
          <tr>
            <td style="height:6px;background:linear-gradient(90deg,#6E440C 0%,#E6C068 30%,#FFF0B8 50%,#E6C068 70%,#6E440C 100%);background-color:#C9973B;font-size:0;line-height:0;">&nbsp;</td>
          </tr>

          <!-- 3D Obsidian & Gold Sanctuary Header -->
          <tr>
            <td align="center" style="background:linear-gradient(160deg,#241B12 0%,#140F0A 60%,#2A1E12 100%);background-color:#18120C;padding:30px 28px 24px;border-bottom:2px solid #C89B3C;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center">
                <tr>
                  <td align="center" style="background:linear-gradient(145deg,#FFFDF7 0%,#F3E7CC 100%);background-color:#FAF3E3;border:2px solid #D8AF5A;border-bottom:4px solid #9E6E1E;border-radius:22px;padding:14px 24px;box-shadow:0 12px 26px rgba(0,0,0,0.45),inset 0 2px 0 rgba(255,255,255,0.9);">
                    ${logoBlock}
                  </td>
                </tr>
              </table>
              <div style="margin-top:16px;font-family:Georgia,'Times New Roman',serif;font-size:16px;font-weight:700;letter-spacing:1.4px;color:#F8E3AA;text-transform:uppercase;">
                AstroLogical Solutions&#8482;
              </div>
              <div style="margin-top:4px;font-size:10.5px;font-weight:700;letter-spacing:2.6px;text-transform:uppercase;color:#C7A463;">
                Vedic Sanctuary &bull; Namastubhyam&#8482;
              </div>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding:32px 30px 26px;background:linear-gradient(180deg,#FFFFFF 0%,#FCF9F2 100%);background-color:#FFFFFF;">
              <div style="text-align:center;margin-bottom:16px;">
                <span style="display:inline-block;padding:6px 16px;border:1px solid #DFC690;border-bottom:2px solid #C39A4A;border-radius:999px;background:linear-gradient(180deg,#FFFDF8 0%,#F7ECD4 100%);background-color:#FAF1DD;font-size:11px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:#7D4F10;box-shadow:0 2px 6px rgba(141,91,20,0.10);">
                  ${escapeHtml(badge)}
                </span>
              </div>

              <h1 style="margin:0 0 10px;text-align:center;font-family:Georgia,'Times New Roman',serif;font-size:25px;line-height:1.28;font-weight:700;color:#1D1710;">
                ${escapeHtml(heading)}
              </h1>
              <p style="margin:0 0 24px;text-align:center;font-size:14.5px;line-height:1.65;color:#5A4E41;">
                ${introHtml}
              </p>

              ${bodyHtml}
            </td>
          </tr>

          <!-- 3D Dark Luxury Footer -->
          <tr>
            <td style="background:linear-gradient(180deg,#1B150F 0%,#120E0A 100%);background-color:#15100B;padding:22px 28px;text-align:center;border-top:2px solid #C89B3C;">
              <div style="font-family:Georgia,'Times New Roman',serif;font-size:15px;font-weight:700;letter-spacing:0.8px;color:#F3DCA2;margin-bottom:6px;">
                AstroLogical Solutions&#8482;
              </div>
              <div style="font-size:12px;line-height:1.6;color:#C8BBA6;margin-bottom:10px;">
                Energized Rudraksha &bull; Natural Shankh &bull; Vedic Kundali &amp; Consultations
              </div>
              <div style="font-size:11px;line-height:1.65;color:#9F927E;">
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

function buildOtpEmailHtml({ otp, label, hasInlineLogo }) {
  const safeOtp = escapeHtml(String(otp || "").trim());
  const safeLabel = escapeHtml(label || "Login Verification");
  const digitTiles = safeOtp
    .split("")
    .map(
      (digit) =>
        `<td align="center" style="padding:0 4px;">
          <div style="width:42px;height:52px;line-height:52px;background:linear-gradient(180deg,#2D241B 0%,#18120C 100%);background-color:#201912;border:1.5px solid #D8AF5A;border-bottom:3px solid #8F641B;border-radius:10px;font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:28px;font-weight:700;color:#FFF5D6;text-align:center;box-shadow:0 6px 14px rgba(0,0,0,0.45),inset 0 1px 0 rgba(255,244,210,0.22);">
            ${digit}
          </div>
        </td>`
    )
    .join("");

  const bodyHtml = `
    <!-- 3D Golden OTP Vault -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 22px;">
      <tr>
        <td align="center" style="background:linear-gradient(160deg,#211912 0%,#120D09 100%);background-color:#19140F;border:2px solid #C89B3C;border-bottom:4px solid #8F641B;border-radius:16px;padding:24px 16px;box-shadow:0 14px 28px rgba(25,18,10,0.22),inset 0 1px 0 rgba(255,236,184,0.18);">
          <div style="font-size:10.5px;font-weight:700;letter-spacing:2.4px;text-transform:uppercase;color:#DFBA6B;margin-bottom:14px;">
            One-Time Security Code
          </div>
          <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" style="margin:0 auto;">
            <tr>${digitTiles}</tr>
          </table>
          <div style="margin-top:14px;font-size:12px;color:#CBBBA0;">
            Valid for <strong style="color:#F6E3B4;">10 minutes</strong> &bull; Single-use verification
          </div>
        </td>
      </tr>
    </table>

    <!-- Security Note -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
      <tr>
        <td style="background-color:#FBF6EA;border:1px solid #EAD9B8;border-left:4px solid #B8862D;border-radius:10px;padding:13px 16px;">
          <p style="margin:0;font-size:12.5px;line-height:1.6;color:#5D5144;">
            <strong style="color:#3A2E21;">Security Reminder:</strong> Never share this OTP with anyone. AstroLogical Solutions&#8482; will never call or message asking for your code. If you didn&rsquo;t request this verification, you can safely ignore this email.
          </p>
        </td>
      </tr>
    </table>`;

  return buildBrandEmailShell({
    preheader: `Your 6-digit AstroLogical Solutions verification code (${safeOtp}) is valid for 10 minutes.`,
    title: `${safeOtp} • AstroLogical Solutions Verification`,
    badge: safeLabel,
    heading: "Namaste, Sacred Verification Code",
    introHtml: `Use the one-time security code below to complete your <strong style="color:#1D1710;">${safeLabel}</strong> on AstroLogical Solutions&#8482;.`,
    bodyHtml,
    hasInlineLogo
  });
}

function buildOrderConfirmationEmailHtml({ order, hasInlineLogo }) {
  const safeId = escapeHtml(order.id);
  const safeName = escapeHtml(order.customerName || "Devotee");
  const safeStatus = escapeHtml(order.status || "Order Placed");
  const safeMethod = escapeHtml(order.paymentMethod || "Online");
  const safeAddress = escapeHtml(
    order.shippingAddressText ||
      [order.address?.street, order.address?.city, order.address?.state, order.address?.pincode]
        .filter(Boolean)
        .join(", ")
  );

  const itemsHtml = (Array.isArray(order.items) ? order.items : [])
    .map((item) => {
      const qty = Number(item.quantity || 1);
      const lineTotal = (Number(item.unitPrice || 0) + Number(item.customSizeCharge || 0)) * qty;
      return `<tr>
        <td style="padding:10px 12px;border-bottom:1px solid #EFE4CE;font-size:13px;color:#241C14;font-weight:600;">
          ${escapeHtml(item.title || "Sacred Item")}
          ${item.customSizeLabel ? `<div style="font-size:11px;font-weight:400;color:#7A6C5D;margin-top:2px;">Size: ${escapeHtml(item.customSizeLabel)}</div>` : ""}
        </td>
        <td align="center" style="padding:10px 8px;border-bottom:1px solid #EFE4CE;font-size:13px;color:#5A4E41;">&times;${qty}</td>
        <td align="right" style="padding:10px 12px;border-bottom:1px solid #EFE4CE;font-size:13px;color:#1D1710;font-weight:700;">${formatInr(lineTotal)}</td>
      </tr>`;
    })
    .join("");

  const bodyHtml = `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 20px;background:linear-gradient(160deg,#211912 0%,#140F0A 100%);background-color:#19140F;border:1.5px solid #C89B3C;border-bottom:3px solid #8F641B;border-radius:14px;box-shadow:0 10px 22px rgba(25,18,10,0.18);">
      <tr>
        <td style="padding:18px 20px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
            <tr>
              <td style="font-size:11px;letter-spacing:1.8px;text-transform:uppercase;color:#DFBA6B;font-weight:700;">Order Reference</td>
              <td align="right" style="font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:#CBBBA0;">${safeStatus}</td>
            </tr>
            <tr>
              <td style="padding-top:6px;font-family:'SFMono-Regular',Consolas,monospace;font-size:20px;font-weight:700;color:#FFF6DC;">${safeId}</td>
              <td align="right" style="padding-top:6px;font-size:13px;font-weight:600;color:#F3DCA2;">${safeMethod}</td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 18px;border:1px solid #E6D5B5;border-radius:12px;overflow:hidden;background-color:#FFFFFF;">
      <tr style="background-color:#FAF3E3;">
        <th align="left" style="padding:10px 12px;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#7D4F10;border-bottom:1px solid #E6D5B5;">Item</th>
        <th align="center" style="padding:10px 8px;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#7D4F10;border-bottom:1px solid #E6D5B5;">Qty</th>
        <th align="right" style="padding:10px 12px;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#7D4F10;border-bottom:1px solid #E6D5B5;">Amount</th>
      </tr>
      ${itemsHtml}
      <tr style="background-color:#FCF8EF;">
        <td colspan="2" align="right" style="padding:12px;font-size:13.5px;font-weight:700;color:#1D1710;">Total Payable</td>
        <td align="right" style="padding:12px;font-size:16px;font-weight:700;color:#8B4726;">${formatInr(order.totalAmount)}</td>
      </tr>
    </table>

    ${
      safeAddress
        ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 22px;">
            <tr>
              <td style="background-color:#FBF6EA;border:1px solid #EAD9B8;border-left:4px solid #B8862D;border-radius:10px;padding:12px 15px;">
                <div style="font-size:11px;font-weight:700;letter-spacing:1.3px;text-transform:uppercase;color:#7D4F10;margin-bottom:4px;">Delivery Address</div>
                <div style="font-size:13px;line-height:1.55;color:#3A2E21;">${safeAddress}</div>
              </td>
            </tr>
          </table>`
        : ""
    }

    <div style="text-align:center;">
      <a href="https://astrologicalsolutions.in/orders" style="display:inline-block;padding:13px 28px;background:linear-gradient(180deg,#C9973B 0%,#9A6A1D 100%);background-color:#B47F2A;border-bottom:3px solid #6E470E;border-radius:999px;font-size:13.5px;font-weight:700;color:#FFFFFF;text-decoration:none;letter-spacing:0.5px;box-shadow:0 8px 18px rgba(141,91,20,0.25);">
        Track Your Order
      </a>
    </div>`;

  return buildBrandEmailShell({
    preheader: `Order ${safeId} confirmed! Total ${order.totalAmount} INR — AstroLogical Solutions™.`,
    title: `Order Confirmed (${safeId}) • AstroLogical Solutions`,
    badge: "Order Confirmation",
    heading: `Namaste ${safeName}, Order Received`,
    introHtml: `Thank you for your sacred order with <strong style="color:#1D1710;">AstroLogical Solutions&#8482;</strong>. Our Vedic team is preparing your items with care.`,
    bodyHtml,
    hasInlineLogo
  });
}

function buildConsultationConfirmationEmailHtml({ booking, hasInlineLogo }) {
  const safeId = escapeHtml(booking.id);
  const safeName = escapeHtml(booking.customerName || "Seeker");
  const safeService = escapeHtml(booking.service || "Vedic Consultation");
  const safeDate = escapeHtml(booking.date || "");
  const safeSlot = escapeHtml(booking.slotLabel || "");
  const safeStatus = escapeHtml(booking.status || "Pending Admin Review");
  const safeConsultant = escapeHtml(booking.consultantName || "Senior Acharya");
  const safeFee = booking.price ? formatInr(booking.price) : "As Confirmed";

  const bodyHtml = `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 20px;background:linear-gradient(160deg,#211912 0%,#140F0A 100%);background-color:#19140F;border:1.5px solid #C89B3C;border-bottom:3px solid #8F641B;border-radius:14px;box-shadow:0 10px 22px rgba(25,18,10,0.18);">
      <tr>
        <td style="padding:18px 20px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
            <tr>
              <td style="font-size:11px;letter-spacing:1.8px;text-transform:uppercase;color:#DFBA6B;font-weight:700;">Session Reference</td>
              <td align="right" style="font-size:11px;letter-spacing:1.4px;text-transform:uppercase;color:#CBBBA0;">${safeStatus}</td>
            </tr>
            <tr>
              <td style="padding-top:6px;font-family:'SFMono-Regular',Consolas,monospace;font-size:20px;font-weight:700;color:#FFF6DC;">${safeId}</td>
              <td align="right" style="padding-top:6px;font-size:13px;font-weight:600;color:#F3DCA2;">${safeFee}</td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 22px;border:1px solid #E6D5B5;border-radius:12px;overflow:hidden;background-color:#FFFFFF;">
      <tr>
        <td style="padding:11px 14px;border-bottom:1px solid #EFE4CE;font-size:12.5px;color:#7A6C5D;width:38%;">Service</td>
        <td style="padding:11px 14px;border-bottom:1px solid #EFE4CE;font-size:13.5px;font-weight:700;color:#1D1710;">${safeService}</td>
      </tr>
      <tr>
        <td style="padding:11px 14px;border-bottom:1px solid #EFE4CE;font-size:12.5px;color:#7A6C5D;">Date &amp; Time Slot</td>
        <td style="padding:11px 14px;border-bottom:1px solid #EFE4CE;font-size:13.5px;font-weight:700;color:#8B4726;">${safeDate} &bull; ${safeSlot}</td>
      </tr>
      <tr>
        <td style="padding:11px 14px;font-size:12.5px;color:#7A6C5D;">Acharya / Guide</td>
        <td style="padding:11px 14px;font-size:13.5px;font-weight:600;color:#1D1710;">${safeConsultant}</td>
      </tr>
    </table>

    <div style="text-align:center;">
      <a href="https://astrologicalsolutions.in/consultation" style="display:inline-block;padding:13px 28px;background:linear-gradient(180deg,#C9973B 0%,#9A6A1D 100%);background-color:#B47F2A;border-bottom:3px solid #6E470E;border-radius:999px;font-size:13.5px;font-weight:700;color:#FFFFFF;text-decoration:none;letter-spacing:0.5px;box-shadow:0 8px 18px rgba(141,91,20,0.25);">
        View Consultation Details
      </a>
    </div>`;

  return buildBrandEmailShell({
    preheader: `Consultation ${safeId} booked for ${safeDate} (${safeSlot}) — AstroLogical Solutions™.`,
    title: `Session Booked (${safeId}) • AstroLogical Solutions`,
    badge: "Consultation Booking",
    heading: `Namaste ${safeName}, Session Booked`,
    introHtml: `Your Vedic consultation request has been registered with <strong style="color:#1D1710;">AstroLogical Solutions&#8482;</strong>. Below are your session details.`,
    bodyHtml,
    hasInlineLogo
  });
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

function getBrandAttachments() {
  const logoPath = resolveBrandLogoPath();
  if (!logoPath) return { hasInlineLogo: false, attachments: undefined };
  return {
    hasInlineLogo: true,
    attachments: [
      {
        filename: "astrological-solutions-logo.png",
        path: logoPath,
        cid: LOGO_CID,
        contentDisposition: "inline"
      }
    ]
  };
}

async function sendOtpEmail(toEmail, otp, label = "Login Verification") {
  const { hasInlineLogo, attachments } = getBrandAttachments();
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
      hasInlineLogo
    }),
    attachments
  });
}

async function sendOrderConfirmationEmail(order) {
  const toEmail = String(order?.customerEmail || "").trim();
  if (!toEmail || !toEmail.includes("@") || toEmail.toLowerCase() === "guest@astrologicalsolutions.in") {
    return { ok: false, error: "No valid customer email on order." };
  }
  const { hasInlineLogo, attachments } = getBrandAttachments();
  return sendTransactionalEmail({
    to: toEmail,
    subject: `Order Confirmed (${order.id}) • AstroLogical Solutions`,
    text: `Namaste ${order.customerName || "Devotee"},

Your order ${order.id} has been placed on AstroLogical Solutions™.
Status: ${order.status || "Order Placed"}
Total: ₹${order.totalAmount}

Track your order: https://astrologicalsolutions.in/orders`,
    html: buildOrderConfirmationEmailHtml({ order, hasInlineLogo }),
    attachments
  });
}

async function sendConsultationConfirmationEmail(booking) {
  const toEmail = String(booking?.customerEmail || booking?.email || "").trim();
  if (!toEmail || !toEmail.includes("@")) {
    return { ok: false, error: "No valid customer email on consultation booking." };
  }
  const { hasInlineLogo, attachments } = getBrandAttachments();
  return sendTransactionalEmail({
    to: toEmail,
    subject: `Session Booked (${booking.id}) • AstroLogical Solutions`,
    text: `Namaste ${booking.customerName || "Seeker"},

Your consultation session (${booking.id}) has been booked on AstroLogical Solutions™.
Service: ${booking.service}
Date & Slot: ${booking.date} • ${booking.slotLabel}
Status: ${booking.status}

View details: https://astrologicalsolutions.in/consultation`,
    html: buildConsultationConfirmationEmailHtml({ booking, hasInlineLogo }),
    attachments
  });
}

export {
  buildConsultationConfirmationEmailHtml,
  buildOrderConfirmationEmailHtml,
  buildOtpEmailHtml,
  isSmtpConfigured,
  resolveBrandLogoPath,
  sendConsultationConfirmationEmail,
  sendOrderConfirmationEmail,
  sendOtpEmail,
  sendTransactionalEmail
};
