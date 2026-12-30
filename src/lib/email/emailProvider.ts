import { ClientInquiry } from "@/types/inquiry";
import { env } from "../config/env";

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character] || character);

export async function sendInquiryEmailNotification(inquiry: ClientInquiry): Promise<boolean> {
  const { resendApiKey, notificationEmail, senderEmail } = env;

  if (!resendApiKey || !notificationEmail || !senderEmail) {
    console.error("[Email Provider] Missing RESEND_API_KEY, NOTIFICATION_EMAIL, or SENDER_EMAIL.");
    return false;
  }

  try {
    const rows = [
      ["Name", inquiry.name],
      ["Email", inquiry.email],
      ["Phone", inquiry.phone || "N/A"],
      ["Company", inquiry.company || "N/A"],
      ["Website / Portfolio", inquiry.website || "N/A"],
      ["Form / Service", inquiry.projectType],
      ["Budget", inquiry.budget],
      ["Timeline", inquiry.timeline || "N/A"],
      ["Source", inquiry.source || "Direct"],
    ];

    const htmlContent = `
      <div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;padding:24px;color:#18181b">
        <h2 style="color:#b84444">New Wroves Website Submission</h2>
        <table style="width:100%;border-collapse:collapse">
          ${rows.map(([label, value]) => `<tr><td style="padding:9px;border-bottom:1px solid #eee;font-weight:bold">${escapeHtml(label)}</td><td style="padding:9px;border-bottom:1px solid #eee">${escapeHtml(value)}</td></tr>`).join("")}
        </table>
        <h3>Details</h3>
        <p style="white-space:pre-wrap;line-height:1.6">${escapeHtml(inquiry.details)}</p>
      </div>
    `;

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify({
        from: `Wroves Website <${senderEmail}>`,
        to: [notificationEmail],
        reply_to: inquiry.email,
        subject: `[Wroves Website] ${inquiry.projectType} - ${inquiry.name}`,
        html: htmlContent,
      }),
    });

    if (!response.ok) {
      console.error("[Email Provider] Resend rejected the notification:", await response.text());
      return false;
    }

    return true;
  } catch (error) {
    console.error("[Email Provider] Failed to send notification:", error);
    return false;
  }
}
