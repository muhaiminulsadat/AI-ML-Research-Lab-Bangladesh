import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useRecruitmentFormStore } from "@/stores/recruitmentForm.store";
import {
  ACADEMIC_LEVELS,
  ACADEMIC_YEARS,
  BD_UNIVERSITIES,
  BD_DEPARTMENTS,
  AcademicLevel,
  AcademicYear,
} from "@/constants/recruitment";

export default function StepAcademic() {
  const { formData, errors, setField } = useRecruitmentFormStore();

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="name">Full Name *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setField("name", e.target.value)}
            placeholder="e.g. Tanvir Ahmed"
          />
          {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email">Email Address *</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => setField("email", e.target.value)}
            placeholder="tanvir@university.ac.bd"
          />
          {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="phone">Phone / WhatsApp (BD) *</Label>
          <Input
            id="phone"
            value={formData.phone}
            onChange={(e) => setField("phone", e.target.value)}
            placeholder="017XXXXXXXX or +88017XXXXXXXX"
          />
          {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="institution">University / Institution *</Label>
          <Input
            id="institution"
            list="bd-universities"
            value={formData.institution}
            onChange={(e) => setField("institution", e.target.value)}
            placeholder="Select or type your university"
          />
          <datalist id="bd-universities">
            {BD_UNIVERSITIES.map((uni) => (
              <option key={uni} value={uni} />
            ))}
          </datalist>
          {errors.institution && <p className="text-xs text-destructive">{errors.institution}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="department">Department / Discipline *</Label>
          <Input
            id="department"
            list="bd-departments"
            value={formData.department}
            onChange={(e) => setField("department", e.target.value)}
            placeholder="e.g. Computer Science and Engineering"
          />
          <datalist id="bd-departments">
            {BD_DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept} />
            ))}
          </datalist>
          {errors.department && <p className="text-xs text-destructive">{errors.department}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="expectedGraduation">Graduation Year / Session *</Label>
          <Input
            id="expectedGraduation"
            value={formData.expectedGraduation}
            onChange={(e) => setField("expectedGraduation", e.target.value)}
            placeholder="e.g. 2026 or 2021-22"
          />
          {errors.expectedGraduation && (
            <p className="text-xs text-destructive">{errors.expectedGraduation}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Degree / Academic Level *</Label>
        <RadioGroup
          value={formData.academicLevel}
          onValueChange={(val: AcademicLevel) => setField("academicLevel", val)}
          className="grid grid-cols-2 sm:grid-cols-4 gap-2"
        >
          {ACADEMIC_LEVELS.map((lvl) => (
            <label
              key={lvl.value}
              className="flex items-center gap-2 border border-border/60 bg-card p-2.5 rounded-lg cursor-pointer hover:border-primary/40 transition-colors"
            >
              <RadioGroupItem value={lvl.value} id={`lvl-${lvl.value}`} />
              <span className="text-xs font-medium">{lvl.label}</span>
            </label>
          ))}
        </RadioGroup>
      </div>

      <div className="space-y-2">
        <Label>Current Academic Standing</Label>
        <RadioGroup
          value={formData.academicYear}
          onValueChange={(val: AcademicYear) => setField("academicYear", val)}
          className="grid grid-cols-3 sm:grid-cols-5 gap-2"
        >
          {ACADEMIC_YEARS.map((yr) => (
            <label
              key={yr.value}
              className="flex items-center gap-2 border border-border/60 bg-card p-2 rounded-lg cursor-pointer hover:border-primary/40 transition-colors"
            >
              <RadioGroupItem value={yr.value} id={`yr-${yr.value}`} />
              <span className="text-xs font-medium">{yr.label}</span>
            </label>
          ))}
        </RadioGroup>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="studentId">Student ID / Roll</Label>
          <Input
            id="studentId"
            value={formData.studentId}
            onChange={(e) => setField("studentId", e.target.value)}
            placeholder="e.g. 1905001"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="cgpa">Current CGPA (Optional)</Label>
          <Input
            id="cgpa"
            value={formData.cgpa}
            onChange={(e) => setField("cgpa", e.target.value)}
            placeholder="e.g. 3.75 / 4.00"
          />
        </div>
      </div>
    </div>
  );
}
