// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, beforeAll } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import toast from "react-hot-toast";
import JoinFormContainer from "./JoinFormContainer";
import { useRecruitmentFormStore } from "@/stores/recruitmentForm.store";
import { submitRecruitmentApplication } from "@/actions/recruitment.action";

vi.mock("react-hot-toast", () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("@/actions/recruitment.action", () => ({
  submitRecruitmentApplication: vi.fn().mockResolvedValue({
    success: true,
    data: { id: "app-test-id" },
  }),
}));

const fillStepOne = () => {
  const store = useRecruitmentFormStore.getState();
  store.setField("name", "John Doe");
  store.setField("email", "john@example.com");
  store.setField("phone", "+8801700000000");
  store.setField("institution", "BUET");
  store.setField("department", "CSE");
  store.setField("expectedGraduation", "2026");
};

const fillStepThree = () => {
  const store = useRecruitmentFormStore.getState();
  store.setField("cvLink", "https://drive.google.com/cv");
  store.setField("statementOfPurpose", "I want to research Bangla NLP models.");
};

describe("JoinFormContainer", () => {
  beforeAll(() => {
    globalThis.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  });

  beforeEach(() => {
    useRecruitmentFormStore.getState().resetForm();
    vi.clearAllMocks();
  });

  it("renders step 1 with form fields", () => {
    render(<JoinFormContainer />);
    expect(screen.getByLabelText(/Full Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email Address/i)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Academic details/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Continue/i })).toBeInTheDocument();
  });

  it("renders the hero slot passed as children", () => {
    render(<JoinFormContainer><h1>Join the lab</h1></JoinFormContainer>);
    expect(screen.getByRole("heading", { name: "Join the lab" })).toBeInTheDocument();
  });

  it("shows errors and focuses the first invalid field when continuing empty", () => {
    render(<JoinFormContainer />);
    fireEvent.click(screen.getByRole("button", { name: /Continue/i }));
    expect(screen.getByText(/Name must be at least 2 characters/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Full Name/i)).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText(/Full Name/i)).toHaveFocus();
  });

  it("advances to step 2 when required step 1 inputs are valid", () => {
    render(<JoinFormContainer />);
    fillStepOne();
    fireEvent.click(screen.getByRole("button", { name: /Continue/i }));
    expect(screen.getByText(/Preferred Division/i)).toBeInTheDocument();
  });

  it("toggles interest areas with pressed state", () => {
    render(<JoinFormContainer />);
    fillStepOne();
    fireEvent.click(screen.getByRole("button", { name: /Continue/i }));
    const tag = screen.getByRole("button", { name: /Bangla NLP & LLMs/i });
    expect(tag).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(tag);
    expect(tag).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("1 selected")).toBeInTheDocument();
  });

  it("returns to a step from the review edit action", () => {
    fillStepOne();
    fillStepThree();
    useRecruitmentFormStore.setState({ currentStep: 4 });
    render(<JoinFormContainer />);
    fireEvent.click(screen.getByRole("button", { name: /Edit Track/i }));
    expect(screen.getByText(/Preferred Division/i)).toBeInTheDocument();
  });

  it("submits from the review step and shows the success view", async () => {
    fillStepOne();
    fillStepThree();
    useRecruitmentFormStore.setState({ currentStep: 4 });
    render(<JoinFormContainer />);
    fireEvent.click(screen.getByRole("button", { name: /Submit Application/i }));
    await waitFor(() => expect(screen.getByRole("heading", { name: /Thanks,|Application received/i })).toBeInTheDocument());
    expect(submitRecruitmentApplication).toHaveBeenCalledTimes(1);
    expect(screen.getByText("app-test-id")).toBeInTheDocument();
  });

  it("shows an error toast and stays on review when submission fails", async () => {
    vi.mocked(submitRecruitmentApplication).mockResolvedValueOnce({
      success: false,
      message: "Duplicate application",
    });
    fillStepOne();
    fillStepThree();
    useRecruitmentFormStore.setState({ currentStep: 4 });
    render(<JoinFormContainer />);
    fireEvent.click(screen.getByRole("button", { name: /Submit Application/i }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Duplicate application"));
    expect(screen.getByRole("heading", { name: /Review & submit/i })).toBeInTheDocument();
  });
});
