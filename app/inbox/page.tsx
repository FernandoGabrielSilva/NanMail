"use client";

import { useState } from "react";
import { useSWRConfig } from "swr";
import { Sidebar, type FolderKey } from "@/components/inbox/sidebar";
import { MessageList } from "@/components/inbox/message-list";
import { MessageViewer } from "@/components/inbox/message-viewer";
import { ComposeDialog } from "@/components/inbox/compose-dialog";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";

export default function InboxPage() {
  const [folder, setFolder] = useState<FolderKey>("INBOX");
  const [starredOnly, setStarredOnly] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [composeOpen, setComposeOpen] = useState(false);
  const [mobileView, setMobileView] = useState<"list" | "viewer">("list");
  const { mutate } = useSWRConfig();

  function handleSelect(id: string) {
    setSelectedId(id);
    setMobileView("viewer");
  }

  return (
    <div className="h-screen flex flex-col">
      <header className="border-b px-4 py-2 flex items-center justify-between">
        <h1 className="text-lg font-semibold">NanMail</h1>
        <Button variant="ghost" size="sm" onClick={() => signOut({ callbackUrl: "/login" })}>
          <LogOut className="h-4 w-4 mr-2" />
          Sign out
        </Button>
      </header>
      <div className="flex-1 flex min-h-0">
        <Sidebar
          active={folder}
          onChange={(f) => {
            setFolder(f);
            setStarredOnly(false);
            setSelectedId(null);
          }}
          onCompose={() => setComposeOpen(true)}
          starred={starredOnly}
          onStarred={() => {
            setStarredOnly((v) => !v);
            setSelectedId(null);
          }}
        />
        <div
          className={`w-80 border-r flex flex-col min-h-0 ${mobileView === "viewer" ? "hidden md:flex" : "flex"}`}
        >
          <MessageList
            folder={folder}
            starredOnly={starredOnly}
            selectedId={selectedId}
            onSelect={handleSelect}
          />
        </div>
        <div
          className={`flex-1 min-w-0 flex flex-col ${mobileView === "list" ? "hidden md:flex" : "flex"}`}
        >
          {mobileView === "viewer" && (
            <div className="md:hidden border-b px-2 py-1">
              <Button variant="ghost" size="sm" onClick={() => setMobileView("list")}>
                Back
              </Button>
            </div>
          )}
          <MessageViewer
            id={selectedId}
            onBack={() => setMobileView("list")}
            onChange={() => mutate((k) => typeof k === "string" && k.startsWith("/api/messages"))}
          />
        </div>
      </div>
      <ComposeDialog
        open={composeOpen}
        onOpenChange={setComposeOpen}
        onSent={() => {}}
      />
    </div>
  );
}
