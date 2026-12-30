import {Suspense} from "react";
import HeroSection from "@/components/landing/HeroSection";
import HeroBackground from "@/components/landing/HeroBackground";
import SponsorMarquee from "@/components/landing/SponsorMarquee";
import MissionSection from "@/components/landing/MissionSection";
import ActivityPreviewSection from "@/components/landing/ActivityPreviewSection";
import DomainsSection from "@/components/landing/DomainsSection";
import LatestResearchSection from "@/components/landing/LatestResearchSection";
import LatestResearchSkeleton from "@/components/landing/LatestResearchSkeleton";
import TeamSection from "@/components/landing/TeamSection";
import DepartmentsSection from "@/components/landing/DepartmentsSection";
import AdvisorSection from "@/components/landing/AdvisorSection";
import CTASection from "@/components/landing/CTASection";

export default function HomePage() {
  return (
    <div className="relative min-h-screen bg-background text-foreground overflow-hidden selection:bg-primary/20 selection:text-foreground">
      <HeroBackground />

      <main className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4 sm:pt-10 lg:pt-14 space-y-12 lg:space-y-16">
        <HeroSection />
        <MissionSection />
        <ActivityPreviewSection />
        <SponsorMarquee />
        <DomainsSection />
        <Suspense fallback={<LatestResearchSkeleton />}>
          <LatestResearchSection />
        </Suspense>
        {/* <TeamSection /> */}
        <AdvisorSection />
        <DepartmentsSection />
        <CTASection />
      </main>
    </div>
  );
}
