"use client";

import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Star, Paperclip } from "lucide-react";
import type { FolderKey } from "./sidebar";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

interface MessageItem {
  id: string;
  fromEmail: string;
  fromName: string | null;
  subject: string;
  isRead: boolean;
  isStarred: boolean;
  hasAttachments: boolean;
  receivedAt: string;
}

interface Props {
  folder: FolderKey;
  starredOnly?: boolean;
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function MessageList({ folder, starredOnly, selectedId, onSelect }: Props) {
  const { data, error, isLoading, mutate } = useSWR(
    `/api/messages?folder=${folder}`,
    fetcher,
    { refreshInterval: 10000 }
  );

  const items: MessageItem[] = (data?.items ?? []).filter((m: MessageItem) =>
    starredOnly ? m.isStarred : true
  );

  if (isLoading) {
    return (
      <div className="p-3 space-y-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-sm text-destructive">
        Failed to load messages.
        <Button variant="link" size="sm" onClick={() => mutate()}>
          Retry
        </Button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="p-6 text-center text-sm text-muted-foreground">
        No messages in this folder.
      </div>
    );
  }

  return (
    <div className="divide-y">
      {items.map((m) => (
        <button
          key={m.id}
          onClick={() => onSelect(m.id)}
          className={cn(
            "w-full text-left px-4 py-3 hover:bg-muted/50 transition-colors",
            selectedId === m.id && "bg-muted",
            !m.isRead && "bg-primary/5"
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <span className={cn("text-sm truncate", !m.isRead && "font-semibold")}>
              {m.fromName || m.fromEmail}
            </span>
            <span className="text-xs text-muted-foreground shrink-0">
              {new Date(m.receivedAt).toLocaleDateString()}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-1">
            {m.isStarred && <Star className="h-3 w-3 text-yellow-500 fill-yellow-500 shrink-0" />}
            {m.hasAttachments && <Paperclip className="h-3 w-3 text-muted-foreground shrink-0" />}
            <span className={cn("text-sm truncate", !m.isRead ? "text-foreground" : "text-muted-foreground")}>
              {m.subject}
            </span>
          </div>
        </button>
      ))}
    </div>
  );
}
