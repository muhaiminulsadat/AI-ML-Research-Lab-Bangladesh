"use client";

import { FileText, GitBranch, Loader2, MoreVertical, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Publication } from "@/lib/research";
import { usePublicationAdminStore } from "@/stores/publicationAdmin.store";

const ICON_ACTION = "size-11 cursor-pointer text-muted-foreground hover:text-foreground active:scale-[0.97] sm:size-9";

interface PublicationActionsProps {
  pub: Publication;
  disabled: boolean;
  onDelete: (pub: Publication) => void;
}

export default function PublicationActions({ pub, disabled, onDelete }: PublicationActionsProps) {
  const openEdit = usePublicationAdminStore((state) => state.openEdit);

  return (
    <div className="col-span-2 flex items-center gap-2 md:col-span-1 md:col-start-3 md:row-start-1">
      <Button
        type="button"
        variant="outline"
        disabled={disabled}
        onClick={() => openEdit(pub)}
        className="h-11 flex-1 cursor-pointer gap-2 active:scale-[0.97] sm:h-9 sm:flex-none sm:px-3.5"
      >
        <Pencil aria-hidden className="size-4" />
        Edit
      </Button>
      {pub.paperUrl && (
        <Button variant="outline" size="icon" className={ICON_ACTION} asChild>
          <a href={pub.paperUrl} target="_blank" rel="noopener noreferrer" aria-label="View paper" title="View Paper">
            <FileText aria-hidden className="size-4" />
          </a>
        </Button>
      )}
      {pub.codeUrl && (
        <Button variant="outline" size="icon" className={ICON_ACTION} asChild>
          <a href={pub.codeUrl} target="_blank" rel="noopener noreferrer" aria-label="View code" title="View Code">
            <GitBranch aria-hidden className="size-4" />
          </a>
        </Button>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon" aria-label="More actions" disabled={disabled} className={ICON_ACTION}>
            {disabled ? (
              <Loader2 aria-hidden className="size-4 animate-spin" />
            ) : (
              <MoreVertical aria-hidden className="size-4" />
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem className="h-10 cursor-pointer sm:h-8" onClick={() => openEdit(pub)}>
            <Pencil aria-hidden className="mr-2 size-4" /> Edit Details
          </DropdownMenuItem>
          <DropdownMenuItem
            className="h-10 cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive sm:h-8"
            onClick={() => onDelete(pub)}
          >
            <Trash2 aria-hidden className="mr-2 size-4" /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
