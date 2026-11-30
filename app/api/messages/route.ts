import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const folder = searchParams.get("folder") || "INBOX";
  const limit = Math.min(Number(searchParams.get("limit") || 50), 100);
  const cursor = searchParams.get("cursor") || undefined;

  const messages = await prisma.message.findMany({
    where: { userId: session.user.id, folder: folder as never },
    orderBy: { receivedAt: "desc" },
    take: limit + 1,
    cursor: cursor ? { id: cursor } : undefined,
    skip: cursor ? 1 : 0,
    select: {
      id: true,
      folder: true,
      fromEmail: true,
      fromName: true,
      toEmail: true,
      subject: true,
      isRead: true,
      isStarred: true,
      hasAttachments: true,
      receivedAt: true,
    },
  });

  const hasMore = messages.length > limit;
  const items = hasMore ? messages.slice(0, limit) : messages;
  const nextCursor = hasMore ? items[items.length - 1].id : null;

  return NextResponse.json({ items, nextCursor });
}
