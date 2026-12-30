import {Suspense} from "react";
import {getCurrentUser} from "@/lib/auth";
import {redirect} from "next/navigation";
import {getPublications} from "@/actions/publication.action";
import PublicationEditor from "./_components/PublicationEditor";
import PublicationsSkeleton from "./_components/PublicationsSkeleton";

export const metadata = {
  title: "Admin - Publications | ML & AI Lab",
};

async function AdminPublications() {
  const {user} = await getCurrentUser();
  if (!user || user.role !== "admin") redirect("/dashboard");

  const pubResult = await getPublications(true);
  const publications = pubResult.success ? pubResult.data : [];

  return <PublicationEditor initialPublications={publications} />;
}

export default function AdminPublicationsPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:py-10 lg:px-8">
      <Suspense fallback={<PublicationsSkeleton />}>
        <AdminPublications />
      </Suspense>
    </div>
  );
}
