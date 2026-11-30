import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;

  const message = await prisma.message.findFirst({
    where: { id, userId: session.user.id },
    include: { attachments: true },
  });

  if (!message) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(message);
}

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;

  const existing = await prisma.message.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  let body: { isRead?: boolean; isStarred?: boolean; folder?: string } = {};
  try {
    body = await req.json();
  } catch {
    // allow empty
  }

  const updated = await prisma.message.update({
    where: { id },
    data: {
      ...(typeof body.isRead === "boolean" ? { isRead: body.isRead } : {}),
      ...(typeof body.isStarred === "boolean" ? { isStarred: body.isStarred } : {}),
      ...(body.folder ? { folder: body.folder as never } : {}),
    },
  });

  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;

  const existing = await prisma.message.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (existing.folder === "TRASH") {
    await prisma.message.delete({ where: { id } });
  } else {
    await prisma.message.update({ where: { id }, data: { folder: "TRASH" } });
  }

  return NextResponse.json({ ok: true });
}
