export default function RecruitmentHero() {
  return (
    <div className="relative flex flex-col items-center gap-4 text-center lg:items-start lg:text-left">
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-x-7 -top-7 bottom-0 bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:18px_18px] [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_75%)] lg:hidden"
      />
      <p className="relative inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground">
        <span className="relative flex size-2">
          <span aria-hidden className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400/60 motion-reduce:animate-none" />
          <span aria-hidden className="relative inline-flex size-2 rounded-full bg-emerald-400" />
        </span>
        Member Recruitment Open
      </p>
      <h1 className="relative text-balance text-3xl font-bold leading-[1.1] tracking-[-0.03em] text-foreground sm:text-[2.75rem] lg:text-3xl">
        Join AI & ML Research Lab <span className="text-primary">Bangladesh</span>
      </h1>
      <p className="relative max-w-md text-pretty text-[15px] leading-relaxed text-muted-foreground lg:text-sm">
        Recruitment open for undergraduate & graduate researchers, engineers, and coordinators across Bangladeshi universities.
      </p>
    </div>
  );
}
