import React from 'react';
import { DashboardHeaderSkeleton, QuizCardsSkeleton } from '@/components/quiz/skeletons';

export default function AdminQuizzesLoading() {
  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-8 min-h-screen">
      <DashboardHeaderSkeleton />
      <QuizCardsSkeleton />
    </div>
  );
}
