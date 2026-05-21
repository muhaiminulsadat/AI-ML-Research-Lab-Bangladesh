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

function GalleryPreview({ images }) {
  if (!images?.length) return null;
  const previews = images.slice(0, 3);
  const extra = images.length - previews.length;

  return (
    <div className="flex items-center gap-1.5">
      {previews.map((src, i) => (
        <div
          key={i}
          className="relative h-9 w-11 overflow-hidden rounded-md border border-border/50 bg-muted/30"
        >
          <Image src={src} alt="" fill className="object-cover" sizes="44px" />
        </div>
      ))}
      {extra > 0 && (
        <span className="text-[10px] font-semibold tabular-nums text-muted-foreground">
          +{extra}
        </span>
      )}
    </div>
  );
}

export function ActivityCard({ activity }) {
  const type = getActivityType(activity.title);
  const photoCount = activity.gallery_images?.length ?? 0;
  const hasGallery = photoCount > 0;

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm",
        "transition-all duration-300 ease-out",
        "hover:border-border hover:shadow-xl hover:shadow-primary/5",
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r opacity-0 transition-opacity duration-300",
          "from-primary/50 via-primary/25 to-transparent group-hover:opacity-100",
        )}
      />
      <div className="pointer-events-none absolute inset-0 rounded-2xl bg-linear-to-br from-primary/5 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      <div className="relative aspect-[16/10] shrink-0 overflow-hidden bg-muted/20">
        {activity.banner_image ? (
          <Image
            src={activity.banner_image}
            alt={activity.title}
            fill
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-muted/30">
            <Images className="h-10 w-10 text-muted-foreground/20" />
          </div>
        )}
        <div className="absolute inset-0 bg-linear-to-t from-card/90 via-card/10 to-transparent" />

        <div className="absolute left-4 top-4">
          <span className="inline-flex items-center rounded-full border border-border/50 bg-card/80 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-foreground backdrop-blur-sm">
            {type}
          </span>
        </div>
      </div>

      <div className="relative z-1 flex flex-1 flex-col p-5">
        <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          {activity.start_date && (
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3 w-3 text-primary/60" />
              {format(new Date(activity.start_date), "MMM d, yyyy")}
            </span>
          )}
          {activity.venue && (
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <MapPin className="h-3 w-3 shrink-0 text-primary/60" />
              <span className="truncate">{activity.venue}</span>
            </span>
          )}
        </div>

        <h3 className="text-lg font-semibold leading-snug tracking-tight text-foreground transition-colors duration-200 group-hover:text-primary">
          <Link href={`/activity/${activity.slug}`} className="focus:outline-none">
            <span className="absolute inset-0 z-10" />
            {activity.title}
          </Link>
        </h3>

        {activity.description && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {activity.description}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border/40 pt-4">
          {hasGallery ? (
            <GalleryPreview images={activity.gallery_images} />
          ) : (
            <span className="text-[11px] font-medium text-muted-foreground">
              No photos yet
            </span>
          )}

          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
            {hasGallery ? (
              <>
                {photoCount} {photoCount === 1 ? "photo" : "photos"}
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </>
            ) : (
              <>
                View details
                <ArrowUpRight className="h-3.5 w-3.5" />
              </>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
