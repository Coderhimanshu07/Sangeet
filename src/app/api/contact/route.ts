import { Resend } from "resend";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const CONTACT_EMAIL = "info@coderhimanshu.in";

type ContactPayload = {
  fullName?: unknown;
  phone?: unknown;
  email?: unknown;
  subject?: unknown;
  message?: unknown;
  company?: unknown;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[0-9+\-\s()]{7,20}$/;

function asTrimmedString(value: unknown, maxLength: number): string {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function cleanHeader(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

function escapeHtml(value: string): string {
  const entities: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };

  return value.replace(/[&<>"']/g, (char) => entities[char]);
}

function row(label: string, value: string): string {
  return `
    <tr>
      <td style="padding:10px 14px;border-bottom:1px solid #eeeeee;color:#666666;font-size:12px;letter-spacing:0.04em;text-transform:uppercase;width:150px;">${label}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #eeeeee;color:#111111;font-size:14px;">${escapeHtml(value)}</td>
    </tr>`;
}

export async function POST(request: Request) {
  try {
    let body: ContactPayload;

    try {
      body = (await request.json()) as ContactPayload;
    } catch {
      return NextResponse.json(
        { ok: false, error: "Invalid request body." },
        { status: 400 },
      );
    }

    // Honeypot: real users never see this field. Bots that fill everything get rejected.
    if (asTrimmedString(body.company, 100)) {
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    const fullName = asTrimmedString(body.fullName, 100);
    const phone = asTrimmedString(body.phone, 30);
    const email = asTrimmedString(body.email, 150);
    const subject = asTrimmedString(body.subject, 150);
    const message = asTrimmedString(body.message, 5000);

    if (
      !fullName ||
      !phone ||
      !email ||
      !subject ||
      !message ||
      !EMAIL_PATTERN.test(email) ||
      !PHONE_PATTERN.test(phone)
    ) {
      return NextResponse.json(
        {
          ok: false,
          error: "Please check your details. Name, phone, email, subject and message are required.",
        },
        { status: 400 },
      );
    }

    const apiKey = process.env.RESEND_API_KEY?.trim();

    if (!apiKey) {
      console.error("Contact form error: RESEND_API_KEY is not configured.");
      return NextResponse.json(
        { ok: false, error: "Email service is not configured yet. Please try again later." },
        { status: 500 },
      );
    }

    const fromEmail =
      process.env.CONTACT_FROM_EMAIL?.trim() || "onboarding@resend.dev";

    const resend = new Resend(apiKey);

    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: CONTACT_EMAIL,
      replyTo: email,
      subject: `Sangeet contact: ${cleanHeader(subject)} — ${cleanHeader(fullName)}`,
      html: `
        <div style="background:#f6f6f6;padding:32px 12px;font-family:Arial,Helvetica,sans-serif;">
          <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #eeeeee;">
            <div style="background:#1db954;padding:24px 28px;">
              <h1 style="margin:0;color:#ffffff;font-size:20px;">New message from Sangeet</h1>
              <p style="margin:6px 0 0;color:rgba(255,255,255,0.85);font-size:13px;">Someone just used the contact form.</p>
            </div>
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;">
              ${row("Full name", fullName)}
              ${row("Contact number", phone)}
              ${row("Email address", email)}
              ${row("Subject", subject)}
              ${row("Sent at", new Date().toISOString())}
            </table>
            <div style="padding:24px 28px;">
              <p style="margin:0 0 10px;color:#666666;font-size:12px;letter-spacing:0.04em;text-transform:uppercase;">Message</p>
              <div style="color:#111111;font-size:14px;line-height:1.7;white-space:pre-wrap;">${escapeHtml(message)}</div>
              <p style="margin:24px 0 0;color:#999999;font-size:12px;">Reply directly to this email to respond to ${escapeHtml(fullName)}.</p>
            </div>
          </div>
        </div>`,
      text: [
        `New message from Sangeet contact form`,
        ``,
        `Full name: ${fullName}`,
        `Contact number: ${phone}`,
        `Email address: ${email}`,
        `Subject: ${subject}`,
        `Sent at: ${new Date().toISOString()}`,
        ``,
        `Message:`,
        message,
      ].join("\n"),
    });

    if (error) {
      console.error("Contact form error: Resend rejected the email.", error);
      return NextResponse.json(
        { ok: false, error: "Could not send your message right now. Please try again." },
        { status: 502 },
      );
    }

    return NextResponse.json({
      ok: true,
      id: data?.id,
      message: "Your message has been sent.",
    });
  } catch (error) {
    console.error("Contact form error:", error);
    return NextResponse.json(
      { ok: false, error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}
