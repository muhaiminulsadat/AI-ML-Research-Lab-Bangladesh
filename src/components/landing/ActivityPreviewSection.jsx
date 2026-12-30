import Link from "next/link";
import { MapPin } from "lucide-react";
import { getActivityWorkshops } from "@/actions/workshop.action";
import { getActivityPreviewImages } from "./activity-preview-utils";
import { ActivityPreviewGallery } from "./ActivityPreviewGallery";
import SectionHeading from "./SectionHeading";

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
      <div className="flex flex-col items-center gap-4 text-center sm:items-start sm:text-left">
        <SectionHeading
          eyebrow="Latest Workshop"
          title={
            <Link
              href={`/activity/${latest.slug}`}
              className="transition-colors hover:text-primary"
            >
              {latest.title}
            </Link>
          }
        />

        {latest.venue && (
          <p className="text-balance text-sm text-muted-foreground">
            <MapPin className="mr-2 inline size-3.5 -translate-y-px text-primary/70" />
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
