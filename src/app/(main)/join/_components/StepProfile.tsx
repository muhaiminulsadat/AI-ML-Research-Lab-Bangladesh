import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  STATEMENT_MIN_LENGTH,
  useRecruitmentFormStore,
} from "@/stores/recruitmentForm.store";
import { cn } from "@/lib/utils";
import FormField, { fieldAria } from "./FormField";
import FormSection from "./FormSection";

export default function StepProfile() {
  const { formData, errors, setField } = useRecruitmentFormStore();
  const statementLength = formData.statementOfPurpose.trim().length;
  const statementMet = statementLength >= STATEMENT_MIN_LENGTH;

  return (
    <div className="space-y-6">
      <FormSection title="Resume">
        <FormField id="cvLink" label="Resume / CV Link" required error={errors.cvLink}>
          <Input id="cvLink" type="url" inputMode="url" className="h-10" value={formData.cvLink} onChange={(e) => setField("cvLink", e.target.value)} placeholder="https://drive.google.com/..." {...fieldAria("cvLink", errors.cvLink)} />
        </FormField>
      </FormSection>

      <FormSection title="Links" className="grid gap-5 space-y-0 sm:grid-cols-2">
        <FormField id="github" label="GitHub Profile" optional>
          <Input id="github" type="url" inputMode="url" className="h-10" value={formData.github} onChange={(e) => setField("github", e.target.value)} placeholder="https://github.com/username" />
        </FormField>
        <FormField id="linkedin" label="LinkedIn Profile" optional>
          <Input id="linkedin" type="url" inputMode="url" className="h-10" value={formData.linkedin} onChange={(e) => setField("linkedin", e.target.value)} placeholder="https://linkedin.com/in/username" />
        </FormField>
        <FormField id="portfolio" label="Personal Website / Scholar Profile" optional className="sm:col-span-2">
          <Input id="portfolio" type="url" inputMode="url" className="h-10" value={formData.portfolio} onChange={(e) => setField("portfolio", e.target.value)} placeholder="https://myportfolio.dev" />
        </FormField>
      </FormSection>

      <FormSection title="Motivation">
        <FormField
          id="statementOfPurpose"
          label="Statement of Purpose"
          required
          error={errors.statementOfPurpose}
          meta={
            <span className={cn("text-xs tabular-nums transition-colors", statementMet ? "text-primary" : "text-muted-foreground")}>
              {statementLength} / {STATEMENT_MIN_LENGTH}
            </span>
          }
        >
          <Textarea id="statementOfPurpose" rows={6} className="min-h-36 resize-y leading-relaxed" value={formData.statementOfPurpose} onChange={(e) => setField("statementOfPurpose", e.target.value)} placeholder="Briefly state your motivation and why you want to join the lab..." {...fieldAria("statementOfPurpose", errors.statementOfPurpose)} />
        </FormField>
        <FormField id="priorExperience" label="Prior Projects or Publications" optional>
          <Textarea id="priorExperience" rows={4} className="min-h-28 resize-y leading-relaxed" value={formData.priorExperience} onChange={(e) => setField("priorExperience", e.target.value)} placeholder="List any notable projects, tools, or papers..." />
        </FormField>
      </FormSection>
    </div>
  );
}
