import { NextRequest, NextResponse } from "next/server";
import { inquirySchema } from "@/lib/validation/inquiry";
import { submitClientInquiry } from "@/lib/services/inquiryService";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validationResult = inquirySchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          errors: validationResult.error.issues.map((err) => ({
            field: err.path.join("."),
            message: err.message,
          })),
        },
        { status: 400 },
      );
    }

    const validatedData = validationResult.data;

    if (validatedData.honeypot?.trim()) {
      return NextResponse.json({ success: true, message: "Inquiry received." });
    }

    if (validatedData.formTimestamp) {
      const submittedAt = Number(validatedData.formTimestamp);
      const elapsed = Date.now() - submittedAt;
      if (!Number.isFinite(submittedAt) || elapsed < 2000 || elapsed > 24 * 60 * 60 * 1000) {
        return NextResponse.json({ success: true, message: "Inquiry received." });
      }
    }

    const { honeypot: _honeypot, formTimestamp: _formTimestamp, ...clientData } = validatedData;
    const result = await submitClientInquiry(clientData);

    return NextResponse.json(result, { status: result.success ? 200 : 503 });
  } catch (error) {
    console.error("[API] Inquiry submission failed:", error);
    return NextResponse.json(
      { success: false, message: "An unexpected error occurred processing your request." },
      { status: 500 },
    );
  }
}
