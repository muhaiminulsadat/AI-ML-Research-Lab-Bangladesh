import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useRecruitmentFormStore } from "@/stores/recruitmentForm.store";

export default function StepProfile() {
  const { formData, errors, setField } = useRecruitmentFormStore();

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="cvLink">Resume / CV Link *</Label>
        <Input
          id="cvLink"
          type="url"
          value={formData.cvLink}
          onChange={(e) => setField("cvLink", e.target.value)}
          placeholder="https://drive.google.com/..."
        />
        {errors.cvLink && (
          <p className="text-xs text-destructive">{errors.cvLink}</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="github">GitHub Profile</Label>
          <Input
            id="github"
            type="url"
            value={formData.github}
            onChange={(e) => setField("github", e.target.value)}
            placeholder="https://github.com/username"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="linkedin">LinkedIn Profile</Label>
          <Input
            id="linkedin"
            type="url"
            value={formData.linkedin}
            onChange={(e) => setField("linkedin", e.target.value)}
            placeholder="https://linkedin.com/in/username"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="portfolio">Personal Website / Scholar Profile</Label>
        <Input
          id="portfolio"
          type="url"
          value={formData.portfolio}
          onChange={(e) => setField("portfolio", e.target.value)}
          placeholder="https://myportfolio.dev"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="statementOfPurpose">Statement of Purpose *</Label>
        <Textarea
          id="statementOfPurpose"
          rows={4}
          value={formData.statementOfPurpose}
          onChange={(e) => setField("statementOfPurpose", e.target.value)}
          placeholder="Briefly state your motivation and why you want to join the lab..."
        />
        {errors.statementOfPurpose && (
          <p className="text-xs text-destructive">
            {errors.statementOfPurpose}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="priorExperience">Prior Projects or Publications</Label>
        <Textarea
          id="priorExperience"
          rows={3}
          value={formData.priorExperience}
          onChange={(e) => setField("priorExperience", e.target.value)}
          placeholder="List any notable projects, tools, or papers..."
        />
      </div>
    </div>
  );
}
