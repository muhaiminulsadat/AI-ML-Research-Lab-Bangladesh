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
    <div className="min-h-screen bg-background pb-20 md:pb-28">
      <ActivityHero />

      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
        <Suspense fallback={<ActivityGridSkeleton />}>
          <ActivitiesGrid />
        </Suspense>
      </section>
    </div>
  );
}
