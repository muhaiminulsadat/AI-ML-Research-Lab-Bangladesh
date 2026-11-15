import { create } from "zustand";
import {
  AcademicLevel,
  AcademicYear,
  RecruitmentDivision,
  ExperienceLevel,
  WeeklyHours,
} from "@/constants/recruitment";

export interface RecruitmentFormData {
  name: string;
  email: string;
  phone: string;
  institution: string;
  department: string;
  academicLevel: AcademicLevel;
  expectedGraduation: string;
  studentId: string;
  academicYear: AcademicYear;
  cgpa: string;
  division: RecruitmentDivision;
  researchInterests: string[];
  experienceLevel: ExperienceLevel;
  weeklyHours: WeeklyHours;
  github: string;
  linkedin: string;
  portfolio: string;
  cvLink: string;
  statementOfPurpose: string;
  priorExperience: string;
}

const initialFormData: RecruitmentFormData = {
  name: "",
  email: "",
  phone: "",
  institution: "",
  department: "",
  academicLevel: "undergraduate",
  expectedGraduation: "",
  studentId: "",
  academicYear: "3rd Year",
  cgpa: "",
  division: "research",
  researchInterests: [],
  experienceLevel: "beginner",
  weeklyHours: "5_to_10",
  github: "",
  linkedin: "",
  portfolio: "",
  cvLink: "",
  statementOfPurpose: "",
  priorExperience: "",
};

interface RecruitmentFormStore {
  currentStep: number;
  formData: RecruitmentFormData;
  errors: Record<string, string>;
  isSubmitting: boolean;
  isSubmitted: boolean;
  submittedId: string | null;
  setField: <K extends keyof RecruitmentFormData>(
    field: K,
    value: RecruitmentFormData[K]
  ) => void;
  toggleInterest: (interest: string) => void;
  validateStep: (step: number) => boolean;
  nextStep: () => boolean;
  prevStep: () => void;
  goToStep: (step: number) => void;
  setSubmitting: (isSubmitting: boolean) => void;
  setSubmitted: (id: string) => void;
  resetForm: () => void;
}

export const STATEMENT_MIN_LENGTH = 20;

const isValidUrl = (url: string) => {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export const useRecruitmentFormStore = create<RecruitmentFormStore>(
  (set, get) => ({
    currentStep: 1,
    formData: { ...initialFormData },
    errors: {},
    isSubmitting: false,
    isSubmitted: false,
    submittedId: null,

    setField: (field, value) => {
      set((state) => ({
        formData: { ...state.formData, [field]: value },
        errors: { ...state.errors, [field]: "" },
      }));
    },

    toggleInterest: (interest) => {
      set((state) => {
        const exists = state.formData.researchInterests.includes(interest);
        const updated = exists
          ? state.formData.researchInterests.filter((i) => i !== interest)
          : [...state.formData.researchInterests, interest];
        return {
          formData: { ...state.formData, researchInterests: updated },
        };
      });
    },

    validateStep: (step: number) => {
      const { formData } = get();
      const newErrors: Record<string, string> = {};

      if (step === 1) {
        if (!formData.name.trim() || formData.name.trim().length < 2) {
          newErrors.name = "Name must be at least 2 characters.";
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
          newErrors.email = "Valid email address is required.";
        }
        if (!formData.phone.trim() || formData.phone.trim().length < 6) {
          newErrors.phone = "Valid contact number is required.";
        }
        if (!formData.institution.trim()) {
          newErrors.institution = "University / Institution is required.";
        }
        if (!formData.department.trim()) {
          newErrors.department = "Department is required.";
        }
        if (!formData.expectedGraduation.trim()) {
          newErrors.expectedGraduation = "Graduation year or session is required.";
        }
      } else if (step === 2) {
        if (!formData.division) {
          newErrors.division = "Please select a preferred division.";
        }
        if (!formData.experienceLevel) {
          newErrors.experienceLevel = "Please select your experience level.";
        }
        if (!formData.weeklyHours) {
          newErrors.weeklyHours = "Please select your weekly commitment.";
        }
      } else if (step === 3) {
        if (!formData.cvLink.trim() || !isValidUrl(formData.cvLink.trim())) {
          newErrors.cvLink = "Valid cloud CV/Resume URL is required.";
        }
        if (
          !formData.statementOfPurpose.trim() ||
          formData.statementOfPurpose.trim().length < STATEMENT_MIN_LENGTH
        ) {
          newErrors.statementOfPurpose = `Statement must be at least ${STATEMENT_MIN_LENGTH} characters.`;
        }
      }

      set({ errors: newErrors });
      return Object.keys(newErrors).length === 0;
    },

    nextStep: () => {
      const { currentStep, validateStep } = get();
      if (!validateStep(currentStep)) {
        return false;
      }
      set({ currentStep: Math.min(currentStep + 1, 4) });
      return true;
    },

    prevStep: () => {
      set((state) => ({
        currentStep: Math.max(state.currentStep - 1, 1),
      }));
    },

    goToStep: (step: number) => {
      if (step < 1 || step > 4) return;
      const { currentStep, validateStep } = get();
      if (step > currentStep && !validateStep(currentStep)) {
        return;
      }
      set({ currentStep: step });
    },

    setSubmitting: (isSubmitting) => set({ isSubmitting }),

    setSubmitted: (id) =>
      set({
        isSubmitted: true,
        isSubmitting: false,
        submittedId: id,
      }),

    resetForm: () =>
      set({
        currentStep: 1,
        formData: { ...initialFormData },
        errors: {},
        isSubmitting: false,
        isSubmitted: false,
        submittedId: null,
      }),
  })
);
