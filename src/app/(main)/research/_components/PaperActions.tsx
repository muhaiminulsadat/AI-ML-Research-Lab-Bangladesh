"use client";

import toast from "react-hot-toast";
import { FileText, GitBranch, Quote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buildCitation, type Publication } from "@/lib/research";

const ACTION = "h-11 gap-2 rounded-lg px-3.5 text-sm active:scale-[0.97] sm:h-9 sm:text-[13px]";

export default function PaperActions({ pub }: { pub: Publication }) {
  const copyCitation = async () => {
    try {
      await navigator.clipboard.writeText(buildCitation(pub));
      toast.success("Citation copied");
    } catch {
      toast.error("Could not copy citation");
    }
  };

  return (
    <div className="grid auto-cols-fr grid-flow-col gap-2 sm:ml-auto sm:flex">
      {pub.paperUrl && (
        <Button asChild className={ACTION}>
          <a href={pub.paperUrl} target="_blank" rel="noopener noreferrer" aria-label="Open paper">
            <FileText aria-hidden className="size-4" />
            Paper
          </a>
        </Button>
      )}
      {pub.codeUrl && (
        <Button asChild variant="outline" className={ACTION}>
          <a href={pub.codeUrl} target="_blank" rel="noopener noreferrer" aria-label="Open code">
            <GitBranch aria-hidden className="size-4" />
            Code
          </a>
        </Button>
      )}
      <Button type="button" variant="outline" onClick={copyCitation} aria-label="Copy citation" className={ACTION}>
        <Quote aria-hidden className="size-4" />
        Cite
      </Button>
    </div>
  );
}
