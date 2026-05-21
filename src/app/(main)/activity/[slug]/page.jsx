import {Suspense} from "react";
import {getWorkshopBySlug} from "@/actions/workshop.action";
import {notFound} from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {format} from "date-fns";
import {Calendar, MapPin, ArrowLeft, Building} from "lucide-react";
import {Badge} from "@/components/ui/badge";
import {Button} from "@/components/ui/button";

export async function generateMetadata({params}) {
  const {slug} = await params;
  const {data} = await getWorkshopBySlug(slug);

  if (!data) return {title: "Activity Not Found"};

  return {
    title: `${data.title} | Activity Gallery`,
    description:
      data.description || "View images and details from this activity.",
  };
}

// Ensure dynamic rendering or caching correctly based on Next.js config
export default async function ActivityDetailPage({params}) {
  const {slug} = await params;
  const {success, data: activity} = await getWorkshopBySlug(slug);

  if (!success || !activity) {
    notFound();
  }

  // To be included in gallery if valid
  const images = activity.gallery_images || [];
  const hasImages = images.length > 0;

  return (
    <article className="min-h-screen bg-background pb-20">
      {/* Hero Header */}
      <header className="relative pt-32 pb-16 md:pt-40 md:pb-24 overflow-hidden border-b border-white/5">
        {/* Background Image blur */}
        {activity.banner_image && (
          <>
            <div className="absolute inset-0 z-0">
              <Image
                src={activity.banner_image}
                alt="Background"
                fill
                className="object-cover opacity-20 scale-105 blur-3xl"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-b from-background/80 to-background z-0" />
          </>
        )}

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto">
            <Button
              variant="ghost"
              size="sm"
              className="mb-8 text-muted-foreground hover:text-foreground -ml-4"
              asChild
            >
              <Link href="/activity">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Gallery
              </Link>
            </Button>

            <div className="flex flex-wrap gap-2 mb-6">
              <Badge className="bg-primary/20 text-primary border-primary/30 hover:bg-primary/30">
                {activity.title.toLowerCase().includes("workshop")
                  ? "Workshop"
                  : "Event"}
              </Badge>
              {activity.status === "past" && (
                <Badge variant="outline" className="border-white/10">
                  Archive
                </Badge>
              )}
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tighter mb-6 leading-tight">
              {activity.title}
            </h1>

            <div className="flex flex-wrap items-center gap-6 text-sm md:text-base text-muted-foreground/80">
              {activity.start_date && (
                <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-full border border-white/5">
                  <Calendar className="w-4 h-4 text-primary" />
                  <span>
                    {format(new Date(activity.start_date), "MMM d, yyyy")}
                    {activity.end_date &&
                      ` - ${format(new Date(activity.end_date), "MMM d, yyyy")}`}
                  </span>
                </div>
              )}
              {activity.venue && (
                <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-full border border-white/5">
                  <MapPin className="w-4 h-4 text-primary" />
                  <span>{activity.venue}</span>
                </div>
              )}
              {activity.university && (
                <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-full border border-white/5">
                  <Building className="w-4 h-4 text-primary" />
                  <span>{activity.university}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto space-y-16">
          {/* Description Section */}
          {(activity.description || activity.gallery_description) && (
            <section className="prose prose-invert prose-lg max-w-none">
              {activity.description && (
                <p className="text-xl text-muted-foreground leading-relaxed">
                  {activity.description}
                </p>
              )}
              {activity.gallery_description && (
                <div className="mt-8 pt-8 border-t border-white/5">
                  <h2 className="text-2xl font-bold tracking-tight text-foreground mb-4">
                    About this Archive
                  </h2>
                  <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">
                    {activity.gallery_description}
                  </p>
                </div>
              )}
            </section>
          )}

          {/* Photo Gallery Grid */}
          {hasImages ? (
            <section>
              <h2 className="text-3xl font-bold tracking-tighter mb-8 flex items-center gap-3">
                <span className="w-8 h-1 bg-primary rounded-full"></span>
                Event Gallery
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {images.map((imgUrl, idx) => (
                  <div
                    key={idx}
                    className={`relative overflow-hidden rounded-xl bg-muted/20 border border-white/5 group ${
                      // Make some items span 2 columns/rows for visual interest if wanted
                      idx % 5 === 0 && images.length > 3
                        ? "sm:col-span-2 sm:row-span-2 aspect-[4/3] sm:aspect-auto"
                        : "aspect-square"
                    }`}
                  >
                    <Image
                      src={imgUrl}
                      alt={`${activity.title} gallery image ${idx + 1}`}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <span className="text-white text-sm font-medium border border-white/20 px-4 py-2 rounded-full bg-black/40 backdrop-blur-sm transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                        View Image
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ) : (
            <div className="text-center py-24 bg-card/30 border border-white/5 rounded-2xl">
              <p className="text-muted-foreground">
                No gallery images available for this activity.
              </p>
            </div>
          )}
        </div>
      </main>
    </article>
  );
}
