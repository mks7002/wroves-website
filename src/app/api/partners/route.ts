import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { submitClientInquiry } from "@/lib/services/inquiryService";

const partnerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  portfolio: z.string().trim().url().max(1000),
  expertise: z.string().trim().min(2).max(100),
  bio: z.string().trim().min(15).max(5000),
  honeypot: z.string().optional(),
  formTimestamp: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const parsed = partnerSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Please check the application details and try again." },
        { status: 400 },
      );
    }

    const data = parsed.data;
    if (data.honeypot?.trim()) {
      return NextResponse.json({ success: true, message: "Application received." });
    }

    if (data.formTimestamp) {
      const submittedAt = Number(data.formTimestamp);
      const elapsed = Date.now() - submittedAt;
      if (!Number.isFinite(submittedAt) || elapsed < 2000 || elapsed > 24 * 60 * 60 * 1000) {
        return NextResponse.json({ success: true, message: "Application received." });
      }
    }

    const result = await submitClientInquiry({
      name: data.name,
      email: data.email,
      website: data.portfolio,
      projectType: "Partner Application - " + data.expertise,
      budget: "Not applicable",
      details: "Partner expertise: " + data.expertise + "\n\nPortfolio: " + data.portfolio + "\n\nExperience summary:\n" + data.bio,
      source: "Partner Network",
    });

    return NextResponse.json(result, { status: result.success ? 200 : 503 });
  } catch (error) {
    console.error("[API] Partner application failed:", error);
    return NextResponse.json(
      { success: false, message: "An unexpected error occurred processing your application." },
      { status: 500 },
    );
  }
}
