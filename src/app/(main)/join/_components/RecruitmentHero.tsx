import { Badge } from "@/components/ui/badge";
import { Sparkles } from "lucide-react";

export default function RecruitmentHero() {
  return (
    <div className="text-center space-y-3 max-w-2xl mx-auto">
      <div className="inline-flex items-center gap-2">
        <Badge variant="outline" className="px-3 py-1 text-xs border-primary/30 text-primary bg-primary/5">
          <Sparkles className="w-3.5 h-3.5 mr-1.5 text-primary" />
          Member Intake Open
        </Badge>
      </div>
      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
        Join AI & ML Research Lab Bangladesh
      </h1>
      <p className="text-sm sm:text-base text-muted-foreground">
        Intake open for undergraduate & graduate researchers, engineers, and coordinators across Bangladeshi universities.
      </p>
    </div>
  );
}
