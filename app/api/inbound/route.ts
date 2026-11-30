import { NextRequest, NextResponse } from "next/server";
import { Webhook } from "svix";
import { prisma } from "@/lib/prisma";

interface ResendEmailReceived {
  type: "email.received";
  created_at: string;
  data: {
    email_id: string;
    from: string;
    to: string[];
    subject: string;
    created_at?: string;
    html?: string | null;
    text?: string | null;
    attachments?: Array<{
      id?: string;
      filename?: string;
      content_type?: string;
      size?: number;
      url?: string;
    }>;
  };
}

export async function POST(req: NextRequest) {
  const secret = process.env.RESEND_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Webhook secret not configured" }, { status: 500 });
  }

  const rawBody = await req.text();

  const svixId = req.headers.get("svix-id");
  const svixTimestamp = req.headers.get("svix-timestamp");
  const svixSignature = req.headers.get("svix-signature");

  if (!svixId || !svixTimestamp || !svixSignature) {
    return NextResponse.json({ error: "Missing svix headers" }, { status: 400 });
  }

  let event: ResendEmailReceived;
  try {
    const wh = new Webhook(secret);
    event = wh.verify(rawBody, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    }) as unknown as ResendEmailReceived;
  } catch (err) {
    console.error("webhook verify failed", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  if (event.type !== "email.received") {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const { data } = event;
  const toEmail = (data.to && data.to[0]) || "";
  const fromRaw = data.from || "";
  const fromMatch = fromRaw.match(/^(.*?)\s*<(.+?)>$/);
  const fromName = fromMatch ? fromMatch[1].trim().replace(/^"|"$/g, "") : null;
  const fromEmail = fromMatch ? fromMatch[2] : fromRaw;

  // Find the owning user by the "to" address.
  const user = await prisma.user.findUnique({ where: { email: toEmail } });
  if (!user) {
    // Accept but don't store if no matching user; still 200 to avoid retries.
    console.warn("No user for inbound address", toEmail);
    return NextResponse.json({ ok: true, stored: false });
  }

  // Idempotency: skip if already stored.
  const existing = await prisma.message.findUnique({ where: { resendId: data.email_id } });
  if (existing) {
    return NextResponse.json({ ok: true, duplicate: true });
  }

  const message = await prisma.message.create({
    data: {
      userId: user.id,
      folder: "INBOX",
      fromEmail,
      fromName,
      toEmail,
      subject: data.subject || "(no subject)",
      text: data.text ?? null,
      html: data.html ?? null,
      resendId: data.email_id,
      receivedAt: data.created_at ? new Date(data.created_at) : new Date(),
      hasAttachments: (data.attachments?.length ?? 0) > 0,
    },
  });

  if (data.attachments?.length) {
    for (const att of data.attachments) {
      await prisma.attachment.create({
        data: {
          messageId: message.id,
          filename: att.filename || "attachment",
          contentType: att.content_type || "application/octet-stream",
          size: att.size ?? 0,
          url: att.url ?? null,
        },
      });
    }
  }

  return NextResponse.json({ ok: true, id: message.id });
}
