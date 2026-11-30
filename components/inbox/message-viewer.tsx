"use client";

import useSWR from "swr";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { ArrowLeft, Star, Trash2, Archive, MailOpen, Mail } from "lucide-react";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

interface Attachment {
  id: string;
  filename: string;
  contentType: string;
  size: number;
  url: string | null;
}

interface Message {
  id: string;
  fromEmail: string;
  fromName: string | null;
  toEmail: string;
  subject: string;
  text: string | null;
  html: string | null;
  isRead: boolean;
  isStarred: boolean;
  folder: string;
  receivedAt: string;
  attachments: Attachment[];
}

interface Props {
  id: string | null;
  onBack?: () => void;
  onChange?: () => void;
}

export function MessageViewer({ id, onBack, onChange }: Props) {
  const { data, isLoading, mutate } = useSWR<Message>(id ? `/api/messages/${id}` : null, fetcher);

  useEffect(() => {
    if (data && !data.isRead && id) {
      fetch(`/api/messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRead: true }),
      })
        .then(() => mutate())
        .then(() => onChange?.())
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, data?.isRead]);

  if (!id) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
        Select a message to read
      </div>
    );
  }

  if (isLoading || !data) {
    return (
      <div className="flex-1 p-6 space-y-4">
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  const m = data;

  async function patch(body: Record<string, unknown>) {
    await fetch(`/api/messages/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    mutate();
    onChange?.();
  }

  async function remove() {
    await fetch(`/api/messages/${id}`, { method: "DELETE" });
    toast.success("Moved to trash");
    onChange?.();
  }

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <div className="border-b px-4 py-3 flex items-center gap-2">
        {onBack && (
          <Button variant="ghost" size="icon" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
        )}
        <Button variant="ghost" size="icon" onClick={() => patch({ isStarred: !m.isStarred })}>
          <Star className={m.isStarred ? "h-4 w-4 text-yellow-500 fill-yellow-500" : "h-4 w-4"} />
        </Button>
        <Button variant="ghost" size="icon" onClick={() => patch({ isRead: !m.isRead })}>
          {m.isRead ? <Mail className="h-4 w-4" /> : <MailOpen className="h-4 w-4" />}
        </Button>
        <Button variant="ghost" size="icon" onClick={() => patch({ folder: "ARCHIVE" })}>
          <Archive className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={remove}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      <div className="p-6 overflow-auto flex-1">
        <h1 className="text-xl font-semibold">{m.subject}</h1>
        <div className="mt-2 text-sm text-muted-foreground">
          <div>
            <span className="font-medium text-foreground">{m.fromName || m.fromEmail}</span>{" "}
            &lt;{m.fromEmail}&gt;
          </div>
          <div>To: {m.toEmail}</div>
          <div>{new Date(m.receivedAt).toLocaleString()}</div>
        </div>
        {m.attachments.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {m.attachments.map((a) => (
              <a
                key={a.id}
                href={a.url ?? "#"}
                target="_blank"
                rel="noreferrer"
                className="text-xs border rounded-md px-2 py-1 hover:bg-muted"
              >
                {a.filename} ({Math.round(a.size / 1024)}KB)
              </a>
            ))}
          </div>
        )}
        <div className="mt-6 prose prose-sm max-w-none dark:prose-invert">
          {m.html ? (
            <div dangerouslySetInnerHTML={{ __html: m.html }} />
          ) : (
            <pre className="whitespace-pre-wrap font-sans text-sm">{m.text}</pre>
          )}
        </div>
      </div>
    </div>
  );
}
