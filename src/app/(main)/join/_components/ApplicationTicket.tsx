import type { CSSProperties } from "react";
import { Clock, Copy, GraduationCap, Plane } from "lucide-react";
import { Button } from "@/components/ui/button";
import { STATUS_LABELS } from "@/constants/recruitment";
import { cn } from "@/lib/utils";

interface TicketField {
  label: string;
  value: string;
}

interface ApplicationTicketProps {
  referenceId: string | null;
  name: string;
  origin: string;
  destination: string;
  fields: TicketField[];
  status?: string;
  onCopy: () => void;
}

const SCALLOP: CSSProperties = {
  WebkitMask:
    "radial-gradient(circle 5px at 50% 0, transparent 97%, #000) top / 14px 51% repeat-x, radial-gradient(circle 5px at 50% 100%, transparent 97%, #000) bottom / 14px 51% repeat-x",
  mask: "radial-gradient(circle 5px at 50% 0, transparent 97%, #000) top / 14px 51% repeat-x, radial-gradient(circle 5px at 50% 100%, transparent 97%, #000) bottom / 14px 51% repeat-x",
};
const PERFORATION = "border-dashed border-white/40 max-sm:border-t-2 sm:border-l-2";
const FIELD_ICONS = [GraduationCap, Clock];

export function toCode(text: string) {
  const bracket = text.match(/\(([^)]+)\)/)?.[1];
  if (bracket) return bracket.slice(0, 4).toUpperCase();
  const initials = text
    .split(/\s+/)
    .filter((word) => /^[A-Za-z]/.test(word) && !/^(of|and|the)$/i.test(word))
    .map((word) => word[0])
    .join("");
  return (initials || text).slice(0, 4).toUpperCase();
}

function Barcode({ value }: { value: string }) {
  const bars = Array.from(value).map((char) => (parseInt(char, 36) % 3) + 1);
  return (
    <div aria-hidden className="flex h-9 items-stretch gap-[2px]">
      {bars.map((width, i) => (
        <span key={i} className="bg-sky-950" style={{ width }} />
      ))}
    </div>
  );
}

function Waves({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 48 14" className={cn("h-3.5 w-12", className)} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M2 4c4-3 6 3 10 0s6 3 10 0 6 3 10 0 6 3 10 0" />
      <path d="M2 11c4-3 6 3 10 0s6 3 10 0 6 3 10 0 6 3 10 0" />
    </svg>
  );
}

export default function ApplicationTicket({ referenceId, name, origin, destination, fields, status = "pending", onCopy }: ApplicationTicketProps) {
  const ticketNo = referenceId ? referenceId.slice(-6).toUpperCase() : null;

  return (
    <div
      style={SCALLOP}
      className="flex flex-col overflow-hidden rounded-md text-sky-950 shadow-[0_12px_32px_-12px_rgb(0_0_0/0.6)] animate-in fade-in-0 zoom-in-95 duration-500 ease-out motion-reduce:animate-none sm:flex-row"
    >
      <div className="flex shrink-0 flex-col justify-between gap-4 bg-sky-950 px-5 py-6 text-white sm:w-40">
        <p className="text-xs font-bold leading-tight tracking-tight">
          ML & AI <span className="text-primary">Research Lab</span>
        </p>
        <p className="text-2xl font-black uppercase leading-[0.95] tracking-tight">
          Recruit<br />
          <span className="text-primary">Pass</span>
        </p>
        <Waves className="text-primary" />
        {ticketNo && <p className="font-mono text-[11px] tracking-wider text-white/70">No. {ticketNo}</p>}
      </div>

      <div className={cn("relative flex-1 overflow-hidden bg-white px-5 py-6", PERFORATION)}>
        <svg aria-hidden viewBox="0 0 200 120" preserveAspectRatio="none" className="absolute -right-8 -top-6 h-36 w-56 text-primary/20">
          <path fill="currentColor" d="M40 10c30-14 70 8 100-2s58 14 56 46-30 40-58 52-74 18-96-6S10 24 40 10z" />
        </svg>
        <div className="relative space-y-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-sky-950/60">Applicant</p>
            <p className="truncate text-xl font-black tracking-tight">{name}</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="min-w-0 max-w-[40%]">
              <p className="font-mono text-2xl font-black">{toCode(origin)}</p>
              <p className="truncate text-[11px] text-sky-950/60">{origin}</p>
            </div>
            <div aria-hidden className="flex flex-1 items-center gap-1.5 text-primary">
              <span className="flex-1 border-t-2 border-dotted border-primary/60" />
              <Plane className="size-4" />
              <span className="flex-1 border-t-2 border-dotted border-primary/60" />
            </div>
            <div className="min-w-0 max-w-[40%] text-right">
              <p className="font-mono text-2xl font-black text-primary">{toCode(destination)}</p>
              <p className="truncate text-[11px] text-sky-950/60">{destination}</p>
            </div>
          </div>

          <dl className="flex flex-wrap items-center gap-y-2 border-t border-sky-950/10 pt-3">
            {fields.map((field, i) => {
              const Icon = FIELD_ICONS[i % FIELD_ICONS.length];
              return (
                <div key={field.label} className={cn("flex min-w-0 items-center gap-2 pr-4", i > 0 && "border-l border-sky-950/15 pl-4")}>
                  <Icon aria-hidden className="size-4 shrink-0 text-primary" />
                  <div className="min-w-0">
                    <dt className="text-[9px] font-bold uppercase tracking-[0.12em] text-sky-950/55">{field.label}</dt>
                    <dd className="truncate text-xs font-bold">{field.value}</dd>
                  </div>
                </div>
              );
            })}
          </dl>
        </div>
      </div>

      <div className={cn("flex shrink-0 flex-col items-center justify-between gap-4 bg-primary px-5 py-6 sm:w-44", PERFORATION)}>
        <div className="-rotate-3 rounded-[40%_60%_55%_45%/55%_45%_60%_40%] bg-amber-300 px-5 py-3 text-center shadow-[3px_3px_0_0_rgb(8_47_73)]">
          <p className="text-[9px] font-bold uppercase tracking-[0.14em]">Status</p>
          <p className="text-lg font-black leading-tight">{STATUS_LABELS[status] ?? status}</p>
        </div>
        {referenceId && (
          <div className="flex w-full flex-col items-center gap-2">
            <div className="w-full overflow-hidden rounded-sm bg-white px-2 py-1.5">
              <Barcode value={referenceId} />
            </div>
            <p className="w-full truncate text-center font-mono text-[10px] text-sky-950/80">{referenceId}</p>
            <Button
              type="button"
              size="sm"
              onClick={onCopy}
              aria-label="Copy reference ID"
              className="h-8 gap-1.5 rounded-full bg-sky-950 px-3 text-xs text-white hover:bg-sky-900 active:scale-[0.97]"
            >
              <Copy aria-hidden className="size-3.5" />
              Copy
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
