import { Input } from "@/components/ui/input";
import { useRecruitmentFormStore } from "@/stores/recruitmentForm.store";
import {
  ACADEMIC_LEVELS,
  ACADEMIC_YEARS,
  BD_UNIVERSITIES,
  BD_DEPARTMENTS,
} from "@/constants/recruitment";
import FormField, { fieldAria } from "./FormField";
import FormSection from "./FormSection";
import ChoiceGroup from "./ChoiceGroup";

const INPUT_CLASS = "h-10";

export default function StepAcademic() {
  const { formData, errors, setField } = useRecruitmentFormStore();

  return (
    <div className="space-y-6">
      <FormSection title="Contact" className="grid gap-5 space-y-0 sm:grid-cols-2">
        <FormField id="name" label="Full Name" required error={errors.name}>
          <Input id="name" autoComplete="name" className={INPUT_CLASS} value={formData.name} onChange={(e) => setField("name", e.target.value)} placeholder="e.g. Tanvir Ahmed" {...fieldAria("name", errors.name)} />
        </FormField>
        <FormField id="email" label="Email Address" required error={errors.email}>
          <Input id="email" type="email" autoComplete="email" className={INPUT_CLASS} value={formData.email} onChange={(e) => setField("email", e.target.value)} placeholder="tanvir@university.ac.bd" {...fieldAria("email", errors.email)} />
        </FormField>
        <FormField id="phone" label="Phone / WhatsApp (BD)" required error={errors.phone} className="sm:col-span-2 sm:max-w-[calc(50%-10px)]">
          <Input id="phone" type="tel" inputMode="tel" autoComplete="tel" className={`${INPUT_CLASS} tabular-nums`} value={formData.phone} onChange={(e) => setField("phone", e.target.value)} placeholder="017XXXXXXXX or +88017XXXXXXXX" {...fieldAria("phone", errors.phone)} />
        </FormField>
      </FormSection>

      <FormSection title="Education">
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField id="institution" label="University / Institution" required error={errors.institution} className="sm:col-span-2">
            <Input id="institution" list="bd-universities" autoComplete="off" className={INPUT_CLASS} value={formData.institution} onChange={(e) => setField("institution", e.target.value)} placeholder="Select or type your university" {...fieldAria("institution", errors.institution)} />
            <datalist id="bd-universities">
              {BD_UNIVERSITIES.map((uni) => (
                <option key={uni} value={uni} />
              ))}
            </datalist>
          </FormField>
          <FormField id="department" label="Department / Discipline" required error={errors.department}>
            <Input id="department" list="bd-departments" autoComplete="off" className={INPUT_CLASS} value={formData.department} onChange={(e) => setField("department", e.target.value)} placeholder="e.g. Computer Science and Engineering" {...fieldAria("department", errors.department)} />
            <datalist id="bd-departments">
              {BD_DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept} />
              ))}
            </datalist>
          </FormField>
          <FormField id="expectedGraduation" label="Graduation Year / Session" required error={errors.expectedGraduation}>
            <Input id="expectedGraduation" className={`${INPUT_CLASS} tabular-nums`} value={formData.expectedGraduation} onChange={(e) => setField("expectedGraduation", e.target.value)} placeholder="e.g. 2026 or 2021-22" {...fieldAria("expectedGraduation", errors.expectedGraduation)} />
          </FormField>
        </div>
        <ChoiceGroup id="academicLevel" label="Degree / Academic Level" required options={ACADEMIC_LEVELS} value={formData.academicLevel} onChange={(val) => setField("academicLevel", val)} className="grid-cols-1 min-[420px]:grid-cols-2 xl:grid-cols-4" />
        <ChoiceGroup id="academicYear" label="Current Academic Standing" options={ACADEMIC_YEARS} value={formData.academicYear} onChange={(val) => setField("academicYear", val)} className="grid-cols-2 sm:grid-cols-3 xl:grid-cols-5" />
      </FormSection>

      <FormSection title="Records" className="grid gap-5 space-y-0 sm:grid-cols-2">
        <FormField id="studentId" label="Student ID / Roll" optional>
          <Input id="studentId" className={`${INPUT_CLASS} tabular-nums`} value={formData.studentId} onChange={(e) => setField("studentId", e.target.value)} placeholder="e.g. 1905001" />
        </FormField>
        <FormField id="cgpa" label="Current CGPA" optional>
          <Input id="cgpa" inputMode="decimal" className={`${INPUT_CLASS} tabular-nums`} value={formData.cgpa} onChange={(e) => setField("cgpa", e.target.value)} placeholder="e.g. 3.75 / 4.00" />
        </FormField>
      </FormSection>
    </div>
  );
}
