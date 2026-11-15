"use client";

import type { LucideIcon } from "lucide-react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ContactAction {
  href: string;
  label: string;
  icon: LucideIcon;
  external?: boolean;
}

interface ApplicantContactRowProps {
  icon: LucideIcon;
  value: string;
  copyLabel: string;
  copied: boolean;
  onCopy: () => void;
  actions: ContactAction[];
}

const ICON_BUTTON =
  "size-9 shrink-0 rounded-lg border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/[0.08] hover:text-white active:scale-[0.94]";

export default function ApplicantContactRow({ icon: Icon, value, copyLabel, copied, onCopy, actions }: ApplicantContactRowProps) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-[#0f111a] p-1.5 pl-3">
      <Icon aria-hidden className="size-4 shrink-0 text-zinc-500" />
      <span className="min-w-0 flex-1 truncate text-sm text-zinc-200">{value}</span>
      <Button type="button" variant="outline" size="icon" onClick={onCopy} aria-label={`Copy ${copyLabel}`} className={ICON_BUTTON}>
        {copied ? <Check className="size-4 text-emerald-400" /> : <Copy className="size-4" />}
      </Button>
      {actions.map((action) => (
        <Button key={action.label} variant="outline" size="icon" asChild className={ICON_BUTTON}>
          <a
            href={action.href}
            aria-label={action.label}
            {...(action.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            <action.icon className="size-4" />
          </a>
        </Button>
      ))}
    </div>
  );
}
