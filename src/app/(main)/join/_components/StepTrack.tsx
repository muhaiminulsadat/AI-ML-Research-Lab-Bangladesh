import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { useRecruitmentFormStore } from "@/stores/recruitmentForm.store";
import {
  RECRUITMENT_DIVISIONS,
  EXPERIENCE_LEVELS,
  WEEKLY_HOURS,
  RESEARCH_INTEREST_TAGS,
  RecruitmentDivision,
  ExperienceLevel,
  WeeklyHours,
} from "@/constants/recruitment";
import { cn } from "@/lib/utils";

export default function StepTrack() {
  const { formData, errors, setField, toggleInterest } =
    useRecruitmentFormStore();

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label>Preferred Division *</Label>
        <RadioGroup
          value={formData.division}
          onValueChange={(val: RecruitmentDivision) => setField("division", val)}
          className="grid grid-cols-1 sm:grid-cols-3 gap-2"
        >
          {RECRUITMENT_DIVISIONS.map((div) => (
            <label
              key={div.value}
              className="flex items-center gap-2.5 border border-border/60 bg-card p-3 rounded-lg cursor-pointer hover:border-primary/40 transition-colors"
            >
              <RadioGroupItem value={div.value} id={`div-${div.value}`} />
              <span className="text-xs font-semibold">{div.label}</span>
            </label>
          ))}
        </RadioGroup>
        {errors.division && (
          <p className="text-xs text-destructive">{errors.division}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Experience Level *</Label>
        <RadioGroup
          value={formData.experienceLevel}
          onValueChange={(val: ExperienceLevel) =>
            setField("experienceLevel", val)
          }
          className="grid grid-cols-3 gap-2"
        >
          {EXPERIENCE_LEVELS.map((exp) => (
            <label
              key={exp.value}
              className="flex items-center gap-2 border border-border/60 bg-card p-3 rounded-lg cursor-pointer hover:border-primary/40 transition-colors"
            >
              <RadioGroupItem value={exp.value} id={`exp-${exp.value}`} />
              <span className="text-xs font-medium">{exp.label}</span>
            </label>
          ))}
        </RadioGroup>
        {errors.experienceLevel && (
          <p className="text-xs text-destructive">{errors.experienceLevel}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Weekly Commitment *</Label>
        <RadioGroup
          value={formData.weeklyHours}
          onValueChange={(val: WeeklyHours) => setField("weeklyHours", val)}
          className="grid grid-cols-2 sm:grid-cols-4 gap-2"
        >
          {WEEKLY_HOURS.map((opt) => (
            <label
              key={opt.value}
              className="flex items-center gap-2 border border-border/60 bg-card p-3 rounded-lg cursor-pointer hover:border-primary/40 transition-colors"
            >
              <RadioGroupItem value={opt.value} id={`hrs-${opt.value}`} />
              <span className="text-xs font-medium">{opt.label}</span>
            </label>
          ))}
        </RadioGroup>
        {errors.weeklyHours && (
          <p className="text-xs text-destructive">{errors.weeklyHours}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Interest Areas (Select All That Apply)</Label>
        <div className="flex flex-wrap gap-2 pt-1">
          {RESEARCH_INTEREST_TAGS.map((interest) => {
            const isSelected =
              formData.researchInterests.includes(interest);
            return (
              <Badge
                key={interest}
                variant={isSelected ? "default" : "outline"}
                className={cn(
                  "cursor-pointer px-3 py-1.5 text-xs font-medium transition-all select-none",
                  isSelected
                    ? "bg-primary text-primary-foreground border-primary"
                    : "hover:bg-muted/60 border-border/60"
                )}
                onClick={() => toggleInterest(interest)}
              >
                {interest}
              </Badge>
            );
          })}
        </div>
      </div>
    </div>
  );
}
