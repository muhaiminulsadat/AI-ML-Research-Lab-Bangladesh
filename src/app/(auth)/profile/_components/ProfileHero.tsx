import { Building2, Mail, Network } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { getInitials, type EnrollmentSummary, type ProfileUser } from "@/lib/profile";
import type { CoverPhoto } from "@/lib/unsplash";
import { getRoleMeta } from "./roleConfig";
import ProfileCover from "./ProfileCover";
import ProfileStats from "./ProfileStats";
import ProfileActions from "./ProfileActions";

type ProfileHeroProps = {
  user: ProfileUser;
  summary: EnrollmentSummary;
  coverPhoto: CoverPhoto | null;
};

export default function ProfileHero({ user, summary, coverPhoto }: ProfileHeroProps) {
  const role = getRoleMeta(user.role);
  const tagline = [user.designation, user.department].filter(Boolean).join(" · ");
  const affiliation = user.university;

  return (
    <Card className="gap-0 rounded-3xl py-0 shadow-sm">
      <ProfileCover photo={coverPhoto} memberId={user.memberId} />

      <div className="relative -mt-20 px-5 pb-6 sm:-mt-24 sm:px-8">
        <Avatar className="size-24 shadow-lg ring-4 ring-card sm:size-28">
          <AvatarImage src={user.profileImage || undefined} alt={user.name} className="object-cover" />
          <AvatarFallback className="bg-muted text-2xl font-semibold">{getInitials(user.name)}</AvatarFallback>
        </Avatar>

        <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{user.name}</h1>
              <Badge variant="outline" className={cn("gap-1 text-xs", role.badge)}>
                <role.icon className="size-3" />
                {role.label}
              </Badge>
            </div>
            {tagline && <p className="text-sm font-medium text-foreground/80">{tagline}</p>}
            <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-sm text-muted-foreground">
              <span className="flex min-w-0 items-center gap-1.5">
                <Mail className="size-3.5 shrink-0" />
                <span className="truncate">{user.email}</span>
              </span>
              {affiliation && (
                <span className="flex items-center gap-1.5">
                  <Building2 className="size-3.5 shrink-0" />
                  {affiliation}
                </span>
              )}
            </div>
          </div>

          {user.researchInterests.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 lg:max-w-sm lg:justify-end">
              {user.researchInterests.map((tag) => (
                <Badge key={tag} variant="secondary" className="rounded-full px-2.5 py-0.5 text-xs font-normal">
                  {tag}
                </Badge>
              ))}
              <span className="ml-1 flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <Network className="size-3.5" />
                Interests
              </span>
            </div>
          )}
        </div>
      </div>

      <Separator className="bg-border/70" />

      <div className="flex flex-col items-center gap-5 px-5 py-5 sm:px-8 lg:flex-row lg:justify-between">
        <ProfileStats summary={summary} joinedAt={user.createdAt} />
        <ProfileActions />
      </div>
    </Card>
  );
}
