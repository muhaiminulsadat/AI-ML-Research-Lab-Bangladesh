"use client";

import { Plus } from "lucide-react";
import PaperCover from "@/components/publications/PaperCover";
import PublicationStatusBadge from "@/components/publications/PublicationStatusBadge";
import { Button } from "@/components/ui/button";
import { getMissingDetails, getVenueCode, type Publication } from "@/lib/research";
import { cn } from "@/lib/utils";
import { usePublicationAdminStore } from "@/stores/publicationAdmin.store";
import PublicationActions from "./PublicationActions";

interface PublicationRowProps {
  pub: Publication;
  isDeleting: boolean;
  onDelete: (pub: Publication) => void;
}

export default function PublicationRow({ pub, isDeleting, onDelete }: PublicationRowProps) {
  const openEdit = usePublicationAdminStore((state) => state.openEdit);
  const date = pub.date ? new Date(pub.date) : null;
  const hasDate = Boolean(date && !Number.isNaN(date.getTime()));
  const missing = getMissingDetails(pub);

  return (
    <li
      aria-busy={isDeleting}
      className={cn(
        "group grid grid-cols-[4.5rem_minmax(0,1fr)] items-start gap-x-4 gap-y-4 p-4 transition-[background-color,opacity] duration-200 hover:bg-secondary/40 sm:p-5 md:grid-cols-[5rem_minmax(0,1fr)_auto] md:gap-x-6",
        isDeleting && "pointer-events-none opacity-50",
      )}
    >
      <div className="md:row-span-2">
        <PaperCover
          seed={`${pub._id}${pub.title}`}
          date={hasDate ? date : null}
          code={getVenueCode(pub.venue)}
          isPublished={pub.status === "published"}
        />
      </div>

      <div className="min-w-0 space-y-2">
        <PublicationStatusBadge status={pub.status} />
        <h2 className="text-pretty text-[15px] font-semibold leading-snug tracking-[-0.01em] sm:text-base">
          <button
            type="button"
            onClick={() => openEdit(pub)}
            className="cursor-pointer rounded-sm text-left outline-none transition-colors hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {pub.title}
          </button>
        </h2>
        <p className="text-[13px] leading-relaxed text-foreground/75">{pub.authors.join(", ")}</p>
        {pub.venue && <p className="text-[13px] leading-relaxed text-muted-foreground">{pub.venue}</p>}
      </div>

      {missing.length > 0 && (
        <div className="col-span-2 flex flex-wrap gap-2 md:col-span-1 md:col-start-2 md:row-start-2">
          {missing.map(({ field, label }) => (
            <Button
              key={field}
              type="button"
              variant="outline"
              aria-label={`Add ${label.toLowerCase()}`}
              onClick={() => openEdit(pub, field)}
              className="h-9 cursor-pointer gap-1.5 border-dashed px-3 text-xs text-muted-foreground active:scale-[0.97] sm:h-8"
            >
              <Plus aria-hidden className="size-3.5" />
              {label}
            </Button>
          ))}
        </div>
      )}

      <PublicationActions pub={pub} disabled={isDeleting} onDelete={onDelete} />
    </li>
  );
}
