"use client";

import { Sheet, SheetContent } from "@/components/ui/sheet";
import ApplicantIdentityHeader from "./ApplicantIdentityHeader";
import ApplicantMetadataTable from "./ApplicantMetadataTable";
import ApplicantStatementCard from "./ApplicantStatementCard";
import ApplicantReviewActions from "./ApplicantReviewActions";

interface ApplicantDetailSheetProps {
  application: any | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdated: () => void;
}

export default function ApplicantDetailSheet({
  application,
  isOpen,
  onClose,
  onUpdated,
}: ApplicantDetailSheetProps) {
  if (!application) return null;

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-xl md:max-w-2xl p-0 gap-0 flex flex-col h-full bg-[#08090f] border-l border-white/[0.08] text-zinc-100 data-[side=right]:sm:max-w-xl data-[side=right]:md:max-w-2xl"
      >
        <ApplicantIdentityHeader application={application} />

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          <ApplicantMetadataTable application={application} />
          <ApplicantStatementCard application={application} />
        </div>

        <div className="border-t border-white/[0.08] bg-[#0c0d14]/95 backdrop-blur-md px-6 py-4">
          <ApplicantReviewActions
            application={application}
            onUpdated={onUpdated}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
