import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { adminGetRecruitmentApplications } from "@/actions/recruitment.action";
import { RecruitmentStats } from "@/constants/recruitment";
import RecruitmentAdminHeader from "./_components/RecruitmentAdminHeader";
import RecruitmentAdminView from "./_components/RecruitmentAdminView";
import RecruitmentAdminSkeleton from "./_components/RecruitmentAdminSkeleton";
import { Suspense } from "react";
import { connection } from "next/server";

export const metadata = {
  title: "Admin - Member Recruitment | ML & AI Lab",
};

const defaultStats: RecruitmentStats = {
  total: 0,
  pending: 0,
  under_review: 0,
  shortlisted: 0,
  accepted: 0,
  rejected: 0,
};

async function AdminRecruitmentData() {
  await connection();
  const { user } = await getCurrentUser();
  if (!user || user.role !== "admin") {
    redirect("/dashboard");
  }

  const result = await adminGetRecruitmentApplications();
  const applications = result.success ? result.data?.applications || [] : [];
  const stats: RecruitmentStats = result.success
    ? result.data?.stats || defaultStats
    : defaultStats;

  return (
    <RecruitmentAdminView
      initialApplications={applications}
      initialStats={stats}
    />
  );
}

export default function AdminRecruitmentPage() {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 lg:px-8 py-10 space-y-6">
      <RecruitmentAdminHeader />
      <Suspense fallback={<RecruitmentAdminSkeleton />}>
        <AdminRecruitmentData />
      </Suspense>
    </div>
  );
}
