import { Briefcase, ClipboardList, Cpu, FlaskConical, Scale, type LucideIcon } from "lucide-react";
import { useRecruitmentFormStore } from "@/stores/recruitmentForm.store";
import {
  RECRUITMENT_DIVISIONS,
  EXPERIENCE_LEVELS,
  WEEKLY_HOURS,
  RESEARCH_INTEREST_TAGS,
  type RecruitmentDivision,
} from "@/constants/recruitment";
import FormSection from "./FormSection";
import ChoiceGroup from "./ChoiceGroup";
import InterestPicker from "./InterestPicker";

const DIVISION_ICONS: Record<RecruitmentDivision, LucideIcon> = {
  administration: ClipboardList,
  research: FlaskConical,
  ict: Cpu,
  law: Scale,
  executives: Briefcase,
};

const DIVISION_OPTIONS = RECRUITMENT_DIVISIONS.map((div) => ({
  ...div,
  icon: DIVISION_ICONS[div.value],
}));

export default function StepTrack() {
  const { formData, errors, setField, toggleInterest } =
    useRecruitmentFormStore();

  return (
    <div className="space-y-6">
      <FormSection title="Division">
        <ChoiceGroup
          id="division"
          label="Preferred Division"
          required
          size="lg"
          options={DIVISION_OPTIONS}
          value={formData.division}
          onChange={(val) => setField("division", val)}
          error={errors.division}
          className="grid-cols-1 sm:grid-cols-6 sm:*:col-span-2 sm:[&>*:nth-last-child(-n+2)]:col-span-3"
        />
      </FormSection>

      <FormSection title="Commitment">
        <ChoiceGroup
          id="experienceLevel"
          label="Experience Level"
          required
          options={EXPERIENCE_LEVELS}
          value={formData.experienceLevel}
          onChange={(val) => setField("experienceLevel", val)}
          error={errors.experienceLevel}
          className="grid-cols-1 min-[420px]:grid-cols-3"
        />
        <ChoiceGroup
          id="weeklyHours"
          label="Weekly Commitment"
          required
          options={WEEKLY_HOURS}
          value={formData.weeklyHours}
          onChange={(val) => setField("weeklyHours", val)}
          error={errors.weeklyHours}
          className="grid-cols-2 sm:grid-cols-4 [&_span]:tabular-nums"
        />
      </FormSection>

      <FormSection title="Interests">
        <InterestPicker
          options={RESEARCH_INTEREST_TAGS}
          selected={formData.researchInterests}
          onToggle={toggleInterest}
        />
      </FormSection>
    </div>
  );
}
