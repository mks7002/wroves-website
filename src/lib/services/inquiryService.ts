import { ClientInquiry } from "@/types/inquiry";
import { saveInquiryToGoogleSheets } from "../sheets/sheetsProvider";
import { sendInquiryEmailNotification } from "../email/emailProvider";

export interface SubmissionResult {
  success: boolean;
  sheetsSaved: boolean;
  emailSent: boolean;
  errors: string[];
}

export async function submitClientInquiry(inquiry: ClientInquiry): Promise<SubmissionResult> {
  const result: SubmissionResult = {
    success: false,
    sheetsSaved: false,
    emailSent: false,
    errors: [],
  };

  const [sheetsResult, emailResult] = await Promise.allSettled([
    saveInquiryToGoogleSheets(inquiry),
    sendInquiryEmailNotification(inquiry),
  ]);

  if (sheetsResult.status === "fulfilled") {
    result.sheetsSaved = sheetsResult.value;
    if (!sheetsResult.value) result.errors.push("Could not save the submission to Google Sheets.");
  } else {
    result.errors.push("Google Sheets error: " + String(sheetsResult.reason));
  }

  if (emailResult.status === "fulfilled") {
    result.emailSent = emailResult.value;
    if (!emailResult.value) result.errors.push("Could not send the email notification.");
  } else {
    result.errors.push("Email notification error: " + String(emailResult.reason));
  }

  result.success = result.sheetsSaved && result.emailSent;
  return result;
}
