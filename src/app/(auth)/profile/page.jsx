import {getCurrentUser} from "@/lib/auth";
import {redirect} from "next/navigation";
import ProfileView from "./_components/ProfileView";
import {Suspense} from "react";
import {connection} from "next/server";
import {Skeleton} from "@/components/ui/skeleton";
import {getUserEnrollments} from "@/actions/enrollment.action";
import {getCoverPhoto} from "@/lib/unsplash";

function ProfileSkeleton() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8 lg:px-8 lg:py-10">
      <div className="overflow-hidden rounded-3xl border bg-card">
        <Skeleton className="h-44 w-full rounded-none sm:h-64 lg:h-72" />
        <div className="-mt-12 space-y-3 px-5 pb-6 sm:px-8">
          <Skeleton className="size-24 rounded-full ring-4 ring-card sm:size-28" />
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
        <div className="flex flex-col items-center gap-4 border-t px-5 py-5 sm:px-8 lg:flex-row lg:justify-between">
          <Skeleton className="h-10 w-full max-w-md" />
          <Skeleton className="h-11 w-64 rounded-full" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Skeleton className="h-72 w-full rounded-2xl md:col-span-2" />
        <Skeleton className="h-48 w-full rounded-2xl" />
      </div>
    </div>
  );
}

async function ProfileContent() {
  await connection();
  const {user} = await getCurrentUser();
  if (!user) redirect("/login");

  const [enrollmentResult, coverPhoto] = await Promise.all([
    getUserEnrollments(),
    getCoverPhoto(user.id),
  ]);

  const parsedUser = {
    ...user,
    socialLinks: user.socialLinks
      ? JSON.parse(user.socialLinks)
      : {github: "", linkedin: "", googleScholar: ""},
    researchInterests: user.researchInterests ?? [],
  };

  return (
    <ProfileView
      user={parsedUser}
      enrollments={enrollmentResult?.success ? enrollmentResult.data : []}
      coverPhoto={coverPhoto}
    />
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <ProfileContent />
    </Suspense>
  );
}
