import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { summarizeEnrollments, type ProfileEnrollment, type ProfileUser } from "@/lib/profile";
import type { CoverPhoto } from "@/lib/unsplash";
import ProfileHero from "./ProfileHero";
import ProfileCoursework from "./ProfileCoursework";
import ProfileLinks from "./ProfileLinks";
import ProfileDialogs from "./ProfileDialogs";

type ProfileViewProps = {
  user: ProfileUser;
  enrollments: ProfileEnrollment[];
  coverPhoto: CoverPhoto | null;
};

export default function ProfileView({ user, enrollments, coverPhoto }: ProfileViewProps) {
  const isAdmin = user.role === "admin";

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8 lg:px-8 lg:py-10">
      <ProfileHero user={user} summary={summarizeEnrollments(enrollments)} coverPhoto={coverPhoto} />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="space-y-6 md:col-span-2">
          {user.bio && (
            <Card className="rounded-2xl" size="sm">
              <CardHeader>
                <CardTitle className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                  About
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed whitespace-pre-line">{user.bio}</p>
              </CardContent>
            </Card>
          )}
          <ProfileCoursework enrollments={enrollments} />
        </div>

        <div className="space-y-6">
          <ProfileLinks links={user.socialLinks} />
          {isAdmin && (
            <Card className="rounded-2xl border-destructive/20 bg-destructive/5 ring-destructive/20" size="sm">
              <CardContent className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-destructive/10">
                  <ShieldCheck className="size-4 text-destructive" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">Admin Panel</p>
                  <p className="truncate text-xs text-muted-foreground">Manage lab members and content</p>
                </div>
                <Button
                  asChild
                  size="icon-sm"
                  variant="outline"
                  className="border-destructive/20 text-destructive hover:bg-destructive/10"
                >
                  <Link href="/admin" aria-label="Open admin panel">
                    <ArrowUpRight />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <ProfileDialogs user={user} coverPhoto={coverPhoto} />
    </div>
  );
}
