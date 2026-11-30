"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSent?: () => void;
}

export function ComposeDialog({ open, onOpenChange, onSent }: Props) {
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [text, setText] = useState("");
  const [html, setHtml] = useState("");
  const [useHtml, setUseHtml] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to,
        subject,
        text: useHtml ? undefined : text,
        html: useHtml ? html : undefined,
      }),
    });
    setLoading(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      toast.error(j.error || "Failed to send");
      return;
    }
    toast.success("Email sent");
    setTo("");
    setSubject("");
    setText("");
    setHtml("");
    onOpenChange(false);
    onSent?.();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>New message</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="to">To</Label>
            <Input id="to" type="email" value={to} onChange={(e) => setTo(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="subject">Subject</Label>
            <Input id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} required />
          </div>
          <div className="flex items-center gap-2 text-sm">
            <button
              type="button"
              className={!useHtml ? "font-semibold" : "text-muted-foreground"}
              onClick={() => setUseHtml(false)}
            >
              Text
            </button>
            <span className="text-muted-foreground">/</span>
            <button
              type="button"
              className={useHtml ? "font-semibold" : "text-muted-foreground"}
              onClick={() => setUseHtml(true)}
            >
              HTML
            </button>
          </div>
          <div className="space-y-2">
            <Label htmlFor="body">Body</Label>
            {useHtml ? (
              <Textarea
                id="body"
                value={html}
                onChange={(e) => setHtml(e.target.value)}
                rows={10}
                placeholder="<p>Hello...</p>"
              />
            ) : (
              <Textarea
                id="body"
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={10}
              />
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Sending..." : "Send"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
