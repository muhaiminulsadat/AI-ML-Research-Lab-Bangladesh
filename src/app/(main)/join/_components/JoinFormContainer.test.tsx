// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import JoinFormContainer from "./JoinFormContainer";
import { useRecruitmentFormStore } from "@/stores/recruitmentForm.store";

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

describe("JoinFormContainer", () => {
  beforeEach(() => {
    useRecruitmentFormStore.getState().resetForm();
    vi.clearAllMocks();
  });

  it("renders step 1 with form fields", () => {
    render(<JoinFormContainer />);
    expect(screen.getByLabelText(/Full Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email Address/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Continue/i })).toBeInTheDocument();
  });

  it("shows error when continuing without required fields", () => {
    render(<JoinFormContainer />);
    fireEvent.click(screen.getByRole("button", { name: /Continue/i }));
    expect(screen.getByText(/Name must be at least 2 characters/i)).toBeInTheDocument();
  });

  it("advances to step 2 when required step 1 inputs are valid", () => {
    render(<JoinFormContainer />);
    const store = useRecruitmentFormStore.getState();
    store.setField("name", "John Doe");
    store.setField("email", "john@example.com");
    store.setField("phone", "+8801700000000");
    store.setField("institution", "BUET");
    store.setField("department", "CSE");
    store.setField("expectedGraduation", "2026");

    fireEvent.click(screen.getByRole("button", { name: /Continue/i }));
    expect(screen.getByText(/Preferred Division/i)).toBeInTheDocument();
  });
});
