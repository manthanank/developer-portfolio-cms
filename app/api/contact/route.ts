import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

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

function sanitizeHeaderText(val: string): string {
  return val.replace(/[\r\n]+/g, " ").trim();
}

export async function GET(request: Request) {
  const adminToken = process.env.CONTACT_ADMIN_TOKEN;
  const authHeader = request.headers.get("authorization");
  const isAuthorized = Boolean(
    isUsableValue(adminToken) && authHeader === `Bearer ${adminToken}`
  );

  return NextResponse.json({
    success: true,
    count: recentInquiries.length,
    ...(isAuthorized ? { inquiries: recentInquiries } : {}),
  });
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = checkRateLimit(`contact:${ip}`, 5, 60_000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many submissions. Please wait a minute and try again." },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSec) },
        }
      );
    }

    const body = await request.json();

    // Honeypot check: automated bots commonly populate hidden URL fields.
    const honeypot = typeof body?.website === "string" ? body.website.trim() : "";
    if (honeypot) {
      return NextResponse.json(
        { error: "Spam check failed." },
        { status: 400 }
      );
    }

    const name = typeof body?.name === "string" ? sanitizeHeaderText(body.name) : "";
    const email = typeof body?.email === "string" ? sanitizeHeaderText(body.email) : "";
    const subject = typeof body?.subject === "string" ? sanitizeHeaderText(body.subject) : "";
    const message = typeof body?.message === "string" ? body.message.trim() : "";

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email, and message are required fields." },
        { status: 400 }
      );
    }

    if (name.length > 120 || email.length > 254 || subject.length > 200 || message.length > 5000) {
      return NextResponse.json(
        { error: "Input exceeds maximum allowed character length." },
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
      id: `inq_${crypto.randomUUID()}`,
      timestamp: new Date().toISOString(),
      name,
      email,
      subject: subject || "Portfolio Inquiry",
      message,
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
          signal: AbortSignal.timeout(8000),
          body: JSON.stringify({
            from: process.env.CONTACT_FROM_EMAIL || "Portfolio Contact <onboarding@resend.dev>",
            to: [process.env.CONTACT_TO_EMAIL || "manthan.ank46@gmail.com"],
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
          signal: AbortSignal.timeout(8000),
          body: JSON.stringify(inquiry),
        });
        if (res.ok) deliveredChannels.push("webhook");
      } catch (err) {
        console.warn("[Contact API] Webhook delivery skipped:", (err as Error).message);
      }
    }

    if (process.env.NODE_ENV === "production" && deliveredChannels.length === 0) {
      return NextResponse.json(
        {
          error:
            "Contact delivery is currently offline. Please email manthan.ank46@gmail.com or visit manthanank.dev/contact.",
        },
        { status: 503 }
      );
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
