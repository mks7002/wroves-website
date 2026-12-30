import { ClientInquiry } from "@/types/inquiry";
import { env } from "../config/env";

export async function saveInquiryToGoogleSheets(inquiry: ClientInquiry): Promise<boolean> {
  const webhookUrl = env.googleSheetsWebhookUrl;

  if (!webhookUrl) {
    console.error("[Sheets Provider] GOOGLE_SHEETS_WEBHOOK_URL is not configured.");
    return false;
  }

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...inquiry,
        submittedAt: new Date().toISOString(),
      }),
      cache: "no-store",
    });

    if (!response.ok) {
      console.error("[Sheets Provider] Webhook responded with status:", response.status);
      return false;
    }

    return true;
  } catch (error) {
    console.error("[Sheets Provider] Failed to submit to Google Sheets:", error);
    return false;
  }
}
