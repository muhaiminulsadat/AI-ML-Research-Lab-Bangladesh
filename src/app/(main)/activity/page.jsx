export const metadata = {
  title: "Activity Gallery | ML & AI Lab Bangladesh",
  description:
    "Browse curated visual archives of past workshops, seminars, and events organized by the ML & AI Research Lab Bangladesh.",
};

import {Suspense} from "react";
import {ActivityHero} from "./_components/ActivityHero";
import {ActivitiesGrid, ActivityGridSkeleton} from "./_components/ActivitiesGrid";

export default function ActivityPage() {
  return (
    <div className="bg-background">
      <ActivityHero />

      <section className="container mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-10">
        <Suspense fallback={<ActivityGridSkeleton />}>
          <ActivitiesGrid />
        </Suspense>
      </section>
    </div>
  );
}
