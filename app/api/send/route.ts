import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getResend } from "@/lib/resend";
import { z } from "zod";

const SendSchema = z.object({
  to: z.string().email(),
  subject: z.string().min(1).max(200),
  text: z.string().optional(),
  html: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user?.email) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = SendSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { to, subject, text, html } = parsed.data;

  try {
    const payload: Record<string, unknown> = {
      from: `${user.name ?? "Webmail"} <${user.email}>`,
      to: [to],
      subject,
    };
    if (text) payload.text = text;
    if (html) payload.html = html;
    const { data, error } = await getResend().emails.send(payload as never);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 502 });
    }

    const message = await prisma.message.create({
      data: {
        userId: user.id,
        folder: "SENT",
        fromEmail: user.email,
        fromName: user.name,
        toEmail: to,
        subject,
        text: text ?? null,
        html: html ?? null,
        resendId: data?.id ?? null,
        isRead: true,
      },
    });

    return NextResponse.json({ ok: true, id: message.id, resendId: data?.id });
  } catch (err) {
    console.error("send error", err);
    return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
  }
}
