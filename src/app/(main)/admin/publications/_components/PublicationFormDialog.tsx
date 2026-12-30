"use client";

import { useRef, useState, type FormEvent } from "react";
import { toast } from "react-hot-toast";
import { Loader2 } from "lucide-react";
import { createPublication, updatePublication } from "@/actions/publication.action";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { parseCommaList } from "@/lib/commaList";
import type { Publication } from "@/lib/research";
import { usePublicationAdminStore } from "@/stores/publicationAdmin.store";
import PublicationFormFields, { fieldId } from "./PublicationFormFields";

export default function PublicationFormDialog({ onSaved }: { onSaved: (pub: Publication) => void }) {
  const [loading, setLoading] = useState(false);
  const [invalidField, setInvalidField] = useState<"title" | "authors" | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const { isFormOpen, editingId, focusField, createDraft, editDraft, updateDraft, closeForm, clearCreateDraft } =
    usePublicationAdminStore();
  const draft = editingId ? editDraft : createDraft;

  const reject = (field: "title" | "authors", message: string) => {
    setInvalidField(field);
    document.getElementById(fieldId(field))?.focus();
    toast.error(message);
  };

  const handleOpenChange = (open: boolean) => {
    if (open || loading) return;
    setInvalidField(null);
    closeForm();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const authors = parseCommaList(draft.authors);
    if (!draft.title.trim()) return reject("title", "Title is required.");
    if (authors.length === 0) return reject("authors", "At least one author is required.");

    const payload = { ...draft, authors, tags: parseCommaList(draft.tags) };
    setInvalidField(null);
    setLoading(true);
    try {
      const res = editingId ? await updatePublication(editingId, payload) : await createPublication(payload);
      if (!res.success) {
        toast.error(res.message);
        return;
      }
      toast.success(res.message);
      onSaved(res.data);
      if (!editingId) clearCreateDraft();
      closeForm();
    } catch {
      toast.error("Could not save. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleAutoFocus = (e: Event) => {
    e.preventDefault();
    const target = focusField ?? (editingId ? null : "title");
    const element = target ? document.getElementById(fieldId(target)) : contentRef.current;
    element?.focus();
  };

  return (
    <Dialog open={isFormOpen} onOpenChange={handleOpenChange}>
      <DialogContent
        ref={contentRef}
        onOpenAutoFocus={handleAutoFocus}
        className="top-0 left-0 flex h-dvh max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-none p-0 sm:top-1/2 sm:left-1/2 sm:h-auto sm:max-h-[90dvh] sm:max-w-2xl sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-xl max-sm:[&>[data-slot=dialog-close]]:top-2.5 max-sm:[&>[data-slot=dialog-close]]:right-2 max-sm:[&>[data-slot=dialog-close]]:size-11"
      >
        <DialogHeader className="shrink-0 border-b border-border px-4 py-5 pr-14 sm:px-6">
          <DialogTitle className="text-lg font-semibold">{editingId ? "Edit Publication" : "Add Publication"}</DialogTitle>
          <DialogDescription className="sr-only">Publication details</DialogDescription>
        </DialogHeader>

        <form noValidate onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6">
            <PublicationFormFields draft={draft} onChange={updateDraft} disabled={loading} invalidField={invalidField} />
          </div>

          <footer className="grid shrink-0 grid-cols-[auto_minmax(0,1fr)] gap-2 border-t border-border bg-card px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:flex sm:justify-end sm:px-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={loading}
              className="h-11 cursor-pointer px-5 active:scale-[0.97] sm:h-9 sm:px-3.5"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="h-11 cursor-pointer active:scale-[0.97] sm:h-9 sm:px-3.5">
              {loading && <Loader2 aria-hidden className="size-4 animate-spin" />}
              {loading ? "Saving..." : editingId ? "Save Changes" : "Save Publication"}
            </Button>
          </footer>
        </form>
      </DialogContent>
    </Dialog>
  );
}
