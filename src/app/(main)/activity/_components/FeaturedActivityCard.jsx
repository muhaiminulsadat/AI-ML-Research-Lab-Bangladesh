import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";
import { Calendar, MapPin, Images, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

function getActivityType(title) {
  const t = title.toLowerCase();
  if (t.includes("workshop")) return "Workshop";
  if (t.includes("seminar")) return "Seminar";
  if (t.includes("conference")) return "Conference";
  return "Event";
}

export function FeaturedActivityCard({ activity }) {
  const photoCount = activity.gallery_images?.length ?? 0;
  const type = getActivityType(activity.title);
  const previews = activity.gallery_images?.slice(0, 4) ?? [];

  return (
    <article
      className={cn(
        "group relative grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]",
        "transition-all duration-300 ease-out",
        "hover:border-border hover:shadow-xl hover:shadow-primary/5",
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 z-20 h-px bg-linear-to-r opacity-0 transition-opacity duration-300",
          "from-primary/50 via-primary/25 to-transparent group-hover:opacity-100",
        )}
      />

      <div className="relative min-h-[220px] overflow-hidden bg-muted/20 md:min-h-[440px]">
        {activity.banner_image ? (
          <Image
            src={activity.banner_image}
            alt={activity.title}
            fill
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
            sizes="(max-width: 768px) 100vw, 58vw"
            priority
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-muted/30">
            <Images className="h-16 w-16 text-muted-foreground/15" />
          </div>
        )}
        <div className="absolute inset-0 bg-linear-to-t from-card via-transparent to-transparent md:bg-linear-to-r md:from-transparent md:via-transparent md:to-card" />

        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          <span className="inline-flex items-center rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary">
            Latest highlight
          </span>
          <span className="inline-flex items-center rounded-full border border-border/50 bg-card/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-foreground backdrop-blur-sm">
            {type}
          </span>
        </div>
      </div>

      <div className="relative z-10 flex flex-col justify-center p-5 md:p-8">
        <div className="mb-4 flex flex-wrap gap-2">
          {activity.start_date && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border/50 bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3 text-primary/60" />
              {format(new Date(activity.start_date), "MMMM d, yyyy")}
            </span>
          )}
          {activity.venue && (
            <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-border/50 bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3 shrink-0 text-primary/60" />
              <span className="truncate">{activity.venue}</span>
            </span>
          )}
          {photoCount > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border/50 bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground">
              <Images className="h-3 w-3 text-primary/60" />
              {photoCount} {photoCount === 1 ? "photo" : "photos"}
            </span>
          )}
        </div>

        <h2 className="text-2xl font-semibold leading-tight tracking-tight text-foreground transition-colors duration-200 group-hover:text-primary md:text-3xl">
          <Link href={`/activity/${activity.slug}`} className="focus:outline-none">
            <span className="absolute inset-0 z-20" />
            {activity.title}
          </Link>
        </h2>

        {activity.description && (
          <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-muted-foreground md:text-base">
            {activity.description}
          </p>
        )}

        {previews.length > 0 && (
          <div className="mt-5 border-t border-border/50 pt-5">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Gallery preview
            </p>
            <div className="grid grid-cols-4 gap-2">
              {previews.map((src, i) => (
                <div
                  key={i}
                  className="relative aspect-[4/3] overflow-hidden rounded-lg border border-border/50 bg-muted/30"
                >
                  <Image
                    src={src}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="120px"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary">
          View full gallery
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-primary/30 transition-colors duration-200 group-hover:bg-primary group-hover:text-primary-foreground">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </article>
  );
}
