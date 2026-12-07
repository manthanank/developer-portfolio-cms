import { NextResponse } from "next/server";

interface ContactInquiryRecord {
  id: string;
  timestamp: string;
  name: string;
  email: string;
  subject: string;
  message: string;
}

const recentInquiries: ContactInquiryRecord[] = [];

function isUsableValue(val: string | undefined): boolean {
  if (!val) return false;
  const trimmed = val.trim();
  return Boolean(trimmed && !trimmed.includes("your_") && !trimmed.includes("placeholder"));
}

export async function GET() {
  return NextResponse.json({
    success: true,
    count: recentInquiries.length,
    inquiries: recentInquiries,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, subject, message } = body;

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email, and message are required fields." },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const inquiry: ContactInquiryRecord = {
      id: `inq_${Date.now()}`,
      timestamp: new Date().toISOString(),
      name: String(name).trim(),
      email: String(email).trim(),
      subject: String(subject || "Portfolio Inquiry").trim(),
      message: String(message).trim(),
    };

    recentInquiries.unshift(inquiry);
    if (recentInquiries.length > 50) recentInquiries.length = 50;

    const deliveredChannels: string[] = [];

    if (isUsableValue(process.env.RESEND_API_KEY)) {
      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          },
          body: JSON.stringify({
            from: process.env.CONTACT_FROM_EMAIL || "Portfolio Contact <onboarding@resend.dev>",
            to: [process.env.CONTACT_TO_EMAIL || "contact@manthanank.dev"],
            reply_to: inquiry.email,
            subject: `[Portfolio] ${inquiry.subject}`,
            text: `From: ${inquiry.name} <${inquiry.email}>\n\n${inquiry.message}`,
          }),
        });
        if (res.ok) deliveredChannels.push("resend");
      } catch (err) {
        console.warn("[Contact API] Resend delivery skipped:", (err as Error).message);
      }
    }

    if (isUsableValue(process.env.CONTACT_WEBHOOK_URL)) {
      try {
        const res = await fetch(process.env.CONTACT_WEBHOOK_URL as string, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(inquiry),
        });
        if (res.ok) deliveredChannels.push("webhook");
      } catch (err) {
        console.warn("[Contact API] Webhook delivery skipped:", (err as Error).message);
      }
    }

    return NextResponse.json({
      success: true,
      id: inquiry.id,
      mode: deliveredChannels.length > 0 ? deliveredChannels.join("+") : "simulation",
      channels: deliveredChannels,
      message: "Inquiry successfully recorded.",
    });
  } catch {
    return NextResponse.json(
      { error: "Internal server error occurred." },
      { status: 500 }
    );
  }
}

