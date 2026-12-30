"use client";

import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { Plus } from "lucide-react";
import { deletePublication } from "@/actions/publication.action";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/hooks/useConfirm";
import { filterPublications, getResearchStats, type Publication } from "@/lib/research";
import { usePublicationAdminStore } from "@/stores/publicationAdmin.store";
import PublicationEmptyState from "./PublicationEmptyState";
import PublicationFormDialog from "./PublicationFormDialog";
import PublicationRow from "./PublicationRow";
import PublicationToolbar from "./PublicationToolbar";

export default function PublicationEditor({ initialPublications }: { initialPublications: Publication[] }) {
  const [publications, setPublications] = useState(initialPublications);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const { search, status, resetFilters, openCreate, closeForm } = usePublicationAdminStore();
  const { confirm, ConfirmationDialog } = useConfirm();

  useEffect(
    () => () => {
      resetFilters();
      closeForm();
    },
    [resetFilters, closeForm],
  );

  const handleSaved = (saved: Publication) => {
    setPublications((prev) =>
      prev.some((p) => p._id === saved._id)
        ? prev.map((p) => (p._id === saved._id ? saved : p))
        : [saved, ...prev],
    );
  };

  const executeDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await deletePublication(id);
      if (res.success) {
        toast.success(res.message);
        setPublications((prev) => prev.filter((p) => p._id !== id));
      } else {
        toast.error(res.message);
      }
    } catch {
      toast.error("An error occurred during deletion.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleDelete = (pub: Publication) => {
    confirm({
      title: "Delete Publication",
      description: `Are you sure you want to permanently delete "${pub.title}"? This action cannot be undone.`,
      confirmText: "Delete",
      cancelText: "Cancel",
      onConfirm: () => executeDelete(pub._id),
    });
  };

  const stats = getResearchStats(publications);
  const visible = filterPublications(publications, { search, status, topic: null });

  return (
    <div className="space-y-5 sm:space-y-6">
      <ConfirmationDialog />

      <header className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">Publications</h1>
        <Button
          onClick={openCreate}
          aria-label="Add Publication"
          className="h-11 cursor-pointer px-4 active:scale-[0.97] sm:h-9 sm:px-3"
        >
          <Plus aria-hidden className="size-4" />
          <span>
            Add<span className="hidden sm:inline"> Publication</span>
          </span>
        </Button>
      </header>

      {publications.length > 0 && (
        <PublicationToolbar
          counts={{ all: stats.total, published: stats.published, ongoing: stats.ongoing }}
        />
      )}

      {visible.length === 0 ? (
        <PublicationEmptyState isFiltered={publications.length > 0} />
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          {visible.map((pub) => (
            <PublicationRow
              key={pub._id}
              pub={pub}
              isDeleting={deletingId === pub._id}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}

      <PublicationFormDialog onSaved={handleSaved} />
    </div>
  );
}
