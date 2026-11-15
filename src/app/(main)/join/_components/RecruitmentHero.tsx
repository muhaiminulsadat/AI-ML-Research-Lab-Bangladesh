export default function RecruitmentHero() {
  return (
    <div className="space-y-4">
      <p className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground">
        <span className="relative flex size-2">
          <span aria-hidden className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400/60 motion-reduce:animate-none" />
          <span aria-hidden className="relative inline-flex size-2 rounded-full bg-emerald-400" />
        </span>
        Member Intake Open
      </p>
      <h1 className="text-balance text-3xl font-bold leading-[1.1] tracking-[-0.03em] text-foreground">
        Join AI & ML Research Lab <span className="text-muted-foreground">Bangladesh</span>
      </h1>
      <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
        Intake open for undergraduate & graduate researchers, engineers, and coordinators across Bangladeshi universities.
      </p>
    </div>
  );
}
