import { Camera, Images, CalendarDays, Users } from "lucide-react";

const CATEGORIES = [
  { label: "Workshops", icon: Users },
  { label: "Seminars", icon: CalendarDays },
  { label: "Events", icon: Images },
];

export function ActivityHero() {
  return (
    <section className="relative border-b border-border/50 overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-linear-to-b from-primary/12 via-primary/4 to-transparent blur-3xl opacity-70" />
      <div className="pointer-events-none absolute inset-0 bg-grid-subtle opacity-[0.35] dark:opacity-[0.2]" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          maskImage: "linear-gradient(to bottom, black 50%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, black 50%, transparent 100%)",
        }}
      />

      <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-14 md:pt-36 md:pb-20">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/80 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground backdrop-blur-sm">
            <Camera className="h-3.5 w-3.5 text-primary" />
            <span className="text-transparent bg-clip-text bg-linear-to-r from-foreground/90 to-muted-foreground">
              Visual archive
            </span>
          </div>

          <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.28em] text-primary/55">
            ML &amp; AI Research Lab · Bangladesh
          </p>

          <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl">
            <span className="hero-gradient">Activity</span>{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-br from-primary via-primary/85 to-primary/50">
              Gallery
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            A curated visual record of workshops, seminars, and community
            events — documenting the people and ideas shaping AI &amp; ML
            research in Bangladesh.
          </p>

          <div className="mx-auto mt-10 flex max-w-lg flex-wrap items-center justify-center gap-2 sm:gap-3">
            {CATEGORIES.map(({ label, icon: Icon }) => (
              <div
                key={label}
                className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/60 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground backdrop-blur-sm"
              >
                <Icon className="h-3 w-3 text-primary/70" />
                {label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
