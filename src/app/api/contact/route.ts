import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const runtime = "nodejs";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body?.name ?? "").trim();
    const email = String(body?.email ?? "").trim();
    const phone = String(body?.phone ?? "").trim();
    const message = String(body?.message ?? "").trim();
    const website = String(body?.website ?? "").trim(); // honeypot

    // Silently accept bot honeypot submissions without sending mail
    if (website) {
      return NextResponse.json({ ok: true });
    }

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Invalid email address" },
        { status: 400 }
      );
    }

    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const contactTo = process.env.CONTACT_TO || smtpUser;

    if (!smtpUser || !smtpPass) {
      console.error("Missing SMTP_USER or SMTP_PASS environment variables.");
      return NextResponse.json(
        { error: "Server mail configuration incomplete" },
        { status: 500 }
      );
    }

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: smtpUser,
        pass: smtpPass.replace(/\s+/g, ""),
      },
    });

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safePhone = escapeHtml(phone || "—");
    const safeMessage = escapeHtml(message).replace(/\n/g, "<br/>");

    await transporter.sendMail({
      from: `"Promem Web" <${smtpUser}>`,
      to: contactTo,
      replyTo: `"${name.replace(/"/g, "")}" <${email}>`,
      subject: `Novi upit s weba — ${name}`,
      text: [
        `Ime i prezime / Tvrtka: ${name}`,
        `E-mail: ${email}`,
        `Telefon: ${phone || "—"}`,
        "",
        "Poruka:",
        message,
      ].join("\n"),
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; color: #0f172a;">
          <h2 style="margin: 0 0 16px; color: #0f172a; border-bottom: 2px solid #0284c7; padding-bottom: 8px;">
            Novi upit s web stranice (promemdoo.com)
          </h2>
          <p style="margin: 6px 0;"><strong>Ime / Tvrtka:</strong> ${safeName}</p>
          <p style="margin: 6px 0;"><strong>E-mail:</strong> <a href="mailto:${safeEmail}">${safeEmail}</a></p>
          <p style="margin: 6px 0;"><strong>Telefon:</strong> ${safePhone}</p>
          <div style="margin-top: 18px; padding: 14px 16px; background: #f8fafc; border-left: 3px solid #0284c7; line-height: 1.5;">
            ${safeMessage}
          </div>
        </div>
      `,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Contact form SMTP error:", err);
    return NextResponse.json(
      { error: "Failed to send message" },
      { status: 500 }
    );
  }
}
