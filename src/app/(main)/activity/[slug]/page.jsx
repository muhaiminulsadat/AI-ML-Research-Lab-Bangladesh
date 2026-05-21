import {getWorkshopBySlug} from "@/actions/workshop.action";
import {notFound} from "next/navigation";
import {
  ActivityDetailHero,
  ActivityDescription,
} from "./_components/ActivityDetailComponents";
import {ActivityGalleryClient} from "./_components/ActivityGalleryClient";

export async function generateMetadata({params}) {
  const {slug} = await params;
  const {data} = await getWorkshopBySlug(slug);

  if (!data) return {title: "Activity Not Found | ML & AI Lab"};

  return {
    title: `${data.title} | Activity Gallery`,
    description:
      data.description || "View images and details from this activity.",
    openGraph: {
      title: data.title,
      description: data.description || "",
      images: data.banner_image ? [data.banner_image] : [],
    },
  };
}

export default async function ActivityDetailPage({params}) {
  const {slug} = await params;
  const {success, data: activity} = await getWorkshopBySlug(slug);

  if (!success || !activity) {
    notFound();
  }

  const images = activity.gallery_images || [];

  return (
    <article className="min-h-screen bg-background">
      <ActivityDetailHero activity={activity} />

      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="max-w-7xl mx-auto space-y-8">
          <ActivityGalleryClient images={images} title={activity.title} />
          <ActivityDescription activity={activity} />
        </div>
      </div>
    </article>
  );
}
