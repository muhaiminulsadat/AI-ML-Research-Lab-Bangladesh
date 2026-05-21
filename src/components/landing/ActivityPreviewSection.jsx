import Link from "next/link";
import { MapPin } from "lucide-react";
import { getActivityWorkshops } from "@/actions/workshop.action";
import { getActivityPreviewImages } from "./activity-preview-utils";
import { ActivityPreviewGallery } from "./ActivityPreviewGallery";

export default async function ActivityPreviewSection() {
  const { data: activities = [] } = await getActivityWorkshops();

  const latest =
    activities.find((a) => getActivityPreviewImages(a).length > 0) ??
    activities[0];

  if (!latest) return null;

  const images = getActivityPreviewImages(latest);
  if (images.length === 0) return null;

  return (
    <section className="border-t border-border/30 space-y-6 pt-2">
      <div className="space-y-4">
        <p className="font-mono text-[11px] tracking-[0.22em] text-primary/70 uppercase">
          // Latest Workshop
        </p>

        <h2 className="text-3xl font-bold tracking-tighter text-foreground leading-none sm:text-4xl">
          <Link
            href={`/activity/${latest.slug}`}
            className="transition-colors hover:text-primary"
          >
            {latest.title}
          </Link>
        </h2>

        {latest.venue && (
          <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-primary/70" />
            {latest.venue}
          </p>
        )}
      </div>

      <ActivityPreviewGallery
        images={images}
        title={latest.title}
        slug={latest.slug}
      />
    </section>
  );
}
