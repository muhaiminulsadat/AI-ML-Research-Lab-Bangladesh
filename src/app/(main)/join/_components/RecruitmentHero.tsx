export default function RecruitmentHero() {
  return (
    <div className="space-y-5">
      <h1 className="text-balance text-3xl font-bold leading-[1.1] tracking-[-0.03em] text-foreground sm:text-4xl lg:text-[2.5rem]">
        Join AI & ML Research Lab Bangladesh
      </h1>
      <p className="max-w-prose text-pretty text-[15px] leading-relaxed text-muted-foreground">
        Intake open for undergraduate & graduate researchers, engineers, and coordinators across Bangladeshi universities.
      </p>
      <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground">
        <span className="relative flex size-2">
          <span aria-hidden className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400/60 motion-reduce:animate-none" />
          <span aria-hidden className="relative inline-flex size-2 rounded-full bg-emerald-400" />
        </span>
        Member Intake Open
      </p>
    </div>
  );
}
