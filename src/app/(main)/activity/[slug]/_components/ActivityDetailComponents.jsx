import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";
import { Calendar, MapPin, ArrowLeft, Building, Images, Camera } from "lucide-react";
import { Badge } from "@/components/ui/badge";

function getActivityType(title) {
  const t = title.toLowerCase();
  if (t.includes("workshop")) return "Workshop";
  if (t.includes("seminar")) return "Seminar";
  if (t.includes("conference")) return "Conference";
  return "Event";
}

function MetaPill({ icon: Icon, children }) {
  return (
    <div className="inline-flex items-center gap-1.5 text-xs text-white/70 bg-white/8 backdrop-blur-sm border border-white/12 rounded-full px-3.5 py-1.5 font-medium">
      <Icon className="w-3 h-3 shrink-0 text-white/50" />
      {children}
    </div>
  );
}

export function ActivityDetailHero({ activity }) {
  const type = getActivityType(activity.title);
  const photoCount = activity.gallery_images?.length ?? 0;

  return (
    <header className="relative w-full h-[65vh] md:h-[78vh] lg:h-[88vh] overflow-hidden bg-muted/20">
      {activity.banner_image ? (
        <Image
          src={activity.banner_image}
          alt={activity.title}
          fill
          className="object-cover scale-[1.02]"
          sizes="100vw"
          priority
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-card via-background to-muted/20" />
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-black/15" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-transparent" />

      <div className="absolute top-6 left-4 md:left-8 z-20">
        <Link
          href="/activity"
          className="inline-flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-white transition-colors bg-black/30 hover:bg-black/50 backdrop-blur-sm border border-white/10 rounded-full px-4 py-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          All Events
        </Link>
      </div>

      <div className="absolute top-5 right-4 md:right-8 z-20">
        {photoCount > 0 && (
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-white/70 bg-black/35 backdrop-blur-sm border border-white/10 rounded-full px-3.5 py-2">
            <Camera className="w-3.5 h-3.5" />
            {photoCount} photos
          </div>
        )}
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10 lg:p-16 z-10">
        <div className="max-w-5xl">
          <div className="flex flex-wrap items-center gap-2 mb-5">
            <Badge className="bg-primary/85 text-primary-foreground border-transparent text-[10px] font-bold tracking-widest uppercase px-3 py-1 backdrop-blur-sm shadow-sm">
              {type}
            </Badge>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[3.5rem] xl:text-[4rem] font-black tracking-tighter leading-[1.02] text-white mb-6 drop-shadow-md">
            {activity.title}
          </h1>

          <div className="flex flex-wrap items-center gap-2">
            {activity.start_date && (
              <MetaPill icon={Calendar}>
                {format(new Date(activity.start_date), "MMMM d, yyyy")}
                {activity.end_date &&
                  ` — ${format(new Date(activity.end_date), "MMMM d, yyyy")}`}
              </MetaPill>
            )}
            {activity.venue && (
              <MetaPill icon={MapPin}>{activity.venue}</MetaPill>
            )}
            {activity.university && (
              <MetaPill icon={Building}>{activity.university}</MetaPill>
            )}
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent pointer-events-none" />
    </header>
  );
}

export function ActivityDescription({ activity }) {
  if (!activity.description && !activity.gallery_description) return null;

  return (
    <div className="border-t border-border/50 pt-10 md:pt-14 pb-6">
      <div className="max-w-3xl">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-1 h-5 bg-primary rounded-full" />
          <h3 className="text-base font-bold tracking-tight">About This Event</h3>
        </div>

        {activity.description && (
          <p className="text-sm md:text-[15px] text-muted-foreground leading-relaxed mb-4">
            {activity.description}
          </p>
        )}
        {activity.gallery_description && (
          <p className="text-sm text-muted-foreground/65 whitespace-pre-wrap leading-relaxed">
            {activity.gallery_description}
          </p>
        )}
      </div>
    </div>
  );
}
