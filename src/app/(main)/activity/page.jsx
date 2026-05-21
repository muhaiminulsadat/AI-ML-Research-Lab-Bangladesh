export const metadata = {
  title: "Activity Gallery | ML & AI Lab",
  description: "Browse our past workshops and events through visual galleries.",
};

import {Suspense} from "react";
import {getActivityWorkshops} from "@/actions/workshop.action";
import {format} from "date-fns";
import Link from "next/link";
import Image from "next/image";
import {Calendar, MapPin, Images, ArrowRight} from "lucide-react";
import {Badge} from "@/components/ui/badge";
import {Card, CardContent, CardFooter} from "@/components/ui/card";
import {Button} from "@/components/ui/button";

function ActivityCard({activity, featured = false}) {
  const isWorkshop = activity.title.toLowerCase().includes("workshop");
  const type = isWorkshop ? "Workshop" : "Event";

  return (
    <Card
      className={`group bg-[#090A0F]/50 border-white/5 overflow-hidden transition-all duration-300 hover:border-white/10 hover:shadow-2xl hover:shadow-primary/5 ${featured ? "md:col-span-2 lg:col-span-3 lg:flex" : ""}`}
    >
      <div
        className={`relative overflow-hidden bg-muted/20 ${featured ? "lg:w-2/3 lg:shrink-0 aspect-[16/9]" : "aspect-video"}`}
      >
        {activity.banner_image ? (
          <Image
            src={activity.banner_image}
            alt={activity.title}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <Images className="w-12 h-12 text-muted-foreground/30" />
          </div>
        )}
        <div className="absolute top-4 left-4 flex gap-2">
          <Badge className="bg-background/80 backdrop-blur-md hover:bg-background/90 text-foreground border-white/10">
            {type}
          </Badge>
          {activity.gallery_images?.length > 0 && (
            <Badge
              variant="outline"
              className="bg-primary/20 backdrop-blur-md text-primary border-primary/30"
            >
              <Images className="w-3 h-3 mr-1" />
              {activity.gallery_images.length}
            </Badge>
          )}
        </div>
      </div>

      <div
        className={`flex flex-col flex-1 p-6 ${featured ? "lg:justify-center" : ""}`}
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            {activity.start_date && (
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {format(new Date(activity.start_date), "MMMM d, yyyy")}
              </div>
            )}
            {activity.venue && (
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                {activity.venue}
              </div>
            )}
          </div>

          <h3
            className={`font-bold tracking-tight text-foreground group-hover:text-primary transition-colors ${featured ? "text-2xl md:text-3xl line-clamp-2" : "text-xl line-clamp-2"}`}
          >
            <Link
              href={`/activity/${activity.slug}`}
              className="focus:outline-none"
            >
              <span className="absolute inset-0 z-10" />
              {activity.title}
            </Link>
          </h3>

          {activity.description && (
            <p
              className={`text-muted-foreground ${featured ? "line-clamp-3 text-base" : "line-clamp-2 text-sm"}`}
            >
              {activity.description}
            </p>
          )}
        </div>

        <div className="mt-6 pt-6 border-t border-white/5 flex items-center justify-between text-sm font-medium text-primary">
          View Gallery
          <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </Card>
  );
}

async function ActivitiesGallery() {
  const {data: activities = []} = await getActivityWorkshops();

  if (!activities || activities.length === 0) {
    return (
      <div className="text-center py-24 bg-card/30 border border-white/5 rounded-2xl">
        <Images className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
        <h3 className="text-lg font-medium text-foreground">
          No activities found
        </h3>
        <p className="text-muted-foreground mt-1">
          Check back later for past workshop and event galleries.
        </p>
      </div>
    );
  }

  const featuredActivity = activities[0];
  const regularActivities = activities.slice(1);

  return (
    <div className="space-y-12">
      {featuredActivity && (
        <section>
          <h2 className="text-sm font-semibold tracking-widest text-primary uppercase mb-6">
            Featured Activity
          </h2>
          <ActivityCard activity={featuredActivity} featured={true} />
        </section>
      )}

      {regularActivities.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold tracking-tight">
              Recent Archives
            </h2>
            {/* Simple filtering visual (could hook it up to state if it was client side, or query params, but static is fine for first version) */}
            <div className="hidden sm:flex gap-2">
              <Badge
                variant="secondary"
                className="bg-white/10 hover:bg-white/15 cursor-pointer transition-colors"
              >
                All
              </Badge>
              <Badge
                variant="outline"
                className="border-white/10 cursor-pointer transition-colors"
              >
                Workshops
              </Badge>
              <Badge
                variant="outline"
                className="border-white/10 cursor-pointer transition-colors"
              >
                Events
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {regularActivities.map((activity) => (
              <ActivityCard key={activity._id} activity={activity} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function ActivityPage() {
  return (
    <div className="min-h-screen pb-24">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden border-b border-white/5">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl">
            <Badge className="mb-6 bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 transition-colors">
              Visual Archive
            </Badge>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tighter mb-6">
              Activity{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/50">
                Gallery
              </span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground/90 max-w-2xl leading-relaxed">
              Explore the highlights and memorable moments from our past
              workshops, seminars, and community events through our curated
              visual archives.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="container mx-auto px-4 py-16">
        <Suspense
          fallback={
            <div className="grid gap-6">
              <div className="h-[400px] rounded-xl bg-card/50 animate-pulse border border-white/5" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-[300px] rounded-xl bg-card/50 animate-pulse border border-white/5"
                  />
                ))}
              </div>
            </div>
          }
        >
          <ActivitiesGallery />
        </Suspense>
      </section>
    </div>
  );
}
