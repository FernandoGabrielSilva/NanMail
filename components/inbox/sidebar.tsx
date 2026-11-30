"use client";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Inbox, Send, Archive, Trash2, FileEdit, Star } from "lucide-react";
import { cn } from "@/lib/utils";

export type FolderKey = "INBOX" | "SENT" | "ARCHIVE" | "TRASH" | "DRAFTS";

const FOLDERS: { key: FolderKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "INBOX", label: "Inbox", icon: Inbox },
  { key: "SENT", label: "Sent", icon: Send },
  { key: "DRAFTS", label: "Drafts", icon: FileEdit },
  { key: "ARCHIVE", label: "Archive", icon: Archive },
  { key: "TRASH", label: "Trash", icon: Trash2 },
];

interface SidebarProps {
  active: FolderKey;
  onChange: (f: FolderKey) => void;
  onCompose: () => void;
  starred?: boolean;
  onStarred?: () => void;
}

export function Sidebar({ active, onChange, onCompose, starred, onStarred }: SidebarProps) {
  return (
    <aside className="w-60 border-r bg-muted/20 flex flex-col h-full">
      <div className="p-4">
        <Button onClick={onCompose} className="w-full" size="lg">
          Compose
        </Button>
      </div>
      <ScrollArea className="flex-1 px-2">
        <nav className="space-y-1">
          {FOLDERS.map((f) => {
            const Icon = f.icon;
            return (
              <button
                key={f.key}
                onClick={() => onChange(f.key)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                  active === f.key
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
                {f.label}
              </button>
            );
          })}
        </nav>
        <Separator className="my-3" />
        <button
          onClick={onStarred}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
            starred ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          <Star className="h-4 w-4" />
          Starred
        </button>
      </ScrollArea>
    </aside>
  );
}
