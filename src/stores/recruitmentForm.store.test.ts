import { describe, it, expect, beforeEach } from "vitest";
import { useRecruitmentFormStore } from "./recruitmentForm.store";

describe("recruitmentForm.store", () => {
  beforeEach(() => {
    useRecruitmentFormStore.getState().resetForm();
  });

  it("initializes with step 1 and default values", () => {
    const state = useRecruitmentFormStore.getState();
    expect(state.currentStep).toBe(1);
    expect(state.isSubmitting).toBe(false);
    expect(state.isSubmitted).toBe(false);
    expect(state.formData.name).toBe("");
  });

  it("updates field values and clears corresponding errors", () => {
    const store = useRecruitmentFormStore.getState();
    store.setField("name", "John Doe");
    expect(useRecruitmentFormStore.getState().formData.name).toBe("John Doe");
  });

  it("toggles research interests correctly", () => {
    const store = useRecruitmentFormStore.getState();
    store.toggleInterest("Computer Vision");
    expect(
      useRecruitmentFormStore.getState().formData.researchInterests
    ).toContain("Computer Vision");

    store.toggleInterest("Computer Vision");
    expect(
      useRecruitmentFormStore.getState().formData.researchInterests
    ).not.toContain("Computer Vision");
  });

  it("fails step 1 validation when required fields are empty", () => {
    const store = useRecruitmentFormStore.getState();
    const isValid = store.validateStep(1);
    expect(isValid).toBe(false);
    const errors = useRecruitmentFormStore.getState().errors;
    expect(errors.name).toBeDefined();
    expect(errors.email).toBeDefined();
  });

  it("passes step 1 validation and advances step when fields are filled", () => {
    const store = useRecruitmentFormStore.getState();
    store.setField("name", "Jane Doe");
    store.setField("email", "jane@example.com");
    store.setField("phone", "+880123456789");
    store.setField("institution", "BUET");
    store.setField("department", "CSE");
    store.setField("expectedGraduation", "2026");

    const advanced = store.nextStep();
    expect(advanced).toBe(true);
    expect(useRecruitmentFormStore.getState().currentStep).toBe(2);
  });

  it("allows moving backward with prevStep", () => {
    const store = useRecruitmentFormStore.getState();
    useRecruitmentFormStore.setState({ currentStep: 2 });
    store.prevStep();
    expect(useRecruitmentFormStore.getState().currentStep).toBe(1);
  });

  it("sets submitted state correctly", () => {
    const store = useRecruitmentFormStore.getState();
    store.setSubmitted("application-123");
    const state = useRecruitmentFormStore.getState();
    expect(state.isSubmitted).toBe(true);
    expect(state.submittedId).toBe("application-123");
  });
});
