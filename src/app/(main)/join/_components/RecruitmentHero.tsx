export default function RecruitmentHero() {
  return (
    <div className="flex flex-col items-center gap-4 text-center lg:items-start lg:text-left">
      <p className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground">
        <span className="relative flex size-2">
          <span aria-hidden className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400/60 motion-reduce:animate-none" />
          <span aria-hidden className="relative inline-flex size-2 rounded-full bg-emerald-400" />
        </span>
        Member Intake Open
      </p>
      <h1 className="text-balance text-3xl font-bold sm:text-[2.75rem] lg:text-3xl leading-[1.1] tracking-[-0.03em] text-foreground">
        Join AI & ML Research Lab <span className="text-primary">Bangladesh</span>
      </h1>
      <p className="max-w-md text-pretty text-[15px] leading-relaxed lg:text-sm text-muted-foreground">
        Intake open for undergraduate & graduate researchers, engineers, and coordinators across Bangladeshi universities.
      </p>
    </div>
  );
}
