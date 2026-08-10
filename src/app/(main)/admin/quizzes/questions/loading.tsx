import React from 'react';
import { DashboardHeaderSkeleton, QuestionsListSkeleton } from '@/components/quiz/skeletons';
import { Skeleton } from '@/components/ui/skeleton';

export default function QuestionsManagementLoading() {
  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-8 min-h-screen">
      <DashboardHeaderSkeleton />
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl border border-border/60 bg-card">
        <Skeleton className="h-10 w-full sm:w-72 rounded-lg" />
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Skeleton className="h-10 w-40 rounded-lg" />
          <Skeleton className="h-10 w-40 rounded-lg" />
        </div>
      </div>
      <QuestionsListSkeleton />
    </div>
  );
}
