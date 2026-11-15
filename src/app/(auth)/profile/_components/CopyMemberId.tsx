"use client";
import { Check, Copy } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";

export default function CopyMemberId({ memberId }: { memberId: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(memberId);
      setCopied(true);
      toast.success("Member ID copied");
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("Copy failed");
    }
  }

  return (
    <Button
      type="button"
      size="sm"
      variant="secondary"
      onClick={handleCopy}
      aria-label={`Copy member ID ${memberId}`}
      className="h-9 rounded-full bg-background px-3 font-mono text-xs tracking-widest shadow-sm transition-transform active:scale-[0.97]"
    >
      {memberId}
      {copied ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5 text-muted-foreground" />}
    </Button>
  );
}
