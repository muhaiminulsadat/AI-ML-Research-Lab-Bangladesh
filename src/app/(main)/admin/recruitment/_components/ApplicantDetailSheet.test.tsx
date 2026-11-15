// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import ApplicantDetailSheet from "./ApplicantDetailSheet";
import * as recruitmentActions from "@/actions/recruitment.action";
import toast from "react-hot-toast";

vi.mock("react-hot-toast", () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("@/actions/recruitment.action", () => ({
  adminUpdateApplicationStatus: vi.fn(),
  adminAcceptAndCreateMember: vi.fn(),
}));

describe("ApplicantDetailSheet", () => {
  const mockApplication = {
    _id: "app-123",
    name: "Muhaiminul Sadat",
    email: "sadat078466@gmail.com",
    phone: "+8801998761247",
    institution: "Bangladesh University of Engineering and Technology (BUET)",
    department: "Computer Science and Engineering (CSE)",
    academicLevel: "undergraduate",
    academicYear: "3rd Year",
    expectedGraduation: "2026",
    studentId: "2104183",
    cgpa: "3.95",
    division: "ict_engineering",
    experienceLevel: "beginner",
    weeklyHours: "10_to_15",
    researchInterests: ["MLOps & Systems", "Bangla NLP & LLMs"],
    cvLink: "https://cloud.storage/resume.pdf",
    github: "https://github.com/sadat",
    linkedin: "https://linkedin.com/in/sadat",
    portfolio: "https://sadat.me",
    statementOfPurpose: "Passionate about building scalable AI infrastructure.",
    priorExperience: "Built distributed pipeline for Bangla corpus collection.",
    status: "pending",
    reviewerNotes: "Strong candidate with top academic performance.",
    createdAt: "2026-11-10T10:00:00.000Z",
  };

  const mockOnClose = vi.fn();
  const mockOnUpdated = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    });
  });

  it("renders nothing when isOpen is false or application is null", () => {
    const { container } = render(
      <ApplicantDetailSheet
        application={null}
        isOpen={false}
        onClose={mockOnClose}
        onUpdated={mockOnUpdated}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders applicant header and contact information correctly", () => {
    render(
      <ApplicantDetailSheet
        application={mockApplication}
        isOpen={true}
        onClose={mockOnClose}
        onUpdated={mockOnUpdated}
      />
    );

    expect(screen.getByText("Muhaiminul Sadat")).toBeInTheDocument();
    expect(screen.getByText("sadat078466@gmail.com")).toBeInTheDocument();
    expect(screen.getByText("+8801998761247")).toBeInTheDocument();
    expect(screen.getAllByText("Pending")).toHaveLength(2);
    expect(screen.getAllByText("ICT & Engineering").length).toBeGreaterThanOrEqual(1);
  });

  it("offers one-tap contact actions and copy buttons", () => {
    render(
      <ApplicantDetailSheet
        application={mockApplication}
        isOpen={true}
        onClose={mockOnClose}
        onUpdated={mockOnUpdated}
      />
    );

    expect(screen.getByRole("link", { name: "Send email" })).toHaveAttribute("href", "mailto:sadat078466@gmail.com");
    expect(screen.getByRole("link", { name: "Call" })).toHaveAttribute("href", "tel:+8801998761247");
    expect(screen.getByRole("link", { name: "WhatsApp" })).toHaveAttribute("href", "https://wa.me/8801998761247");

    fireEvent.click(screen.getByRole("button", { name: "Copy email" }));
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith("sadat078466@gmail.com");
  });

  it("hides phone actions when no phone is given", () => {
    render(
      <ApplicantDetailSheet
        application={{ ...mockApplication, phone: "" }}
        isOpen={true}
        onClose={mockOnClose}
        onUpdated={mockOnUpdated}
      />
    );

    expect(screen.queryByRole("link", { name: "Call" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "WhatsApp" })).not.toBeInTheDocument();
  });

  it("collapses reviewer notes when empty and opens them on demand", () => {
    render(
      <ApplicantDetailSheet
        application={{ ...mockApplication, reviewerNotes: "" }}
        isOpen={true}
        onClose={mockOnClose}
        onUpdated={mockOnUpdated}
      />
    );

    expect(screen.queryByLabelText("Reviewer Notes")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Notes/i }));
    expect(screen.getByLabelText("Reviewer Notes")).toBeInTheDocument();
  });

  it("renders academic background and track profile", () => {
    render(
      <ApplicantDetailSheet
        application={mockApplication}
        isOpen={true}
        onClose={mockOnClose}
        onUpdated={mockOnUpdated}
      />
    );

    expect(
      screen.getByText(
        "Bangladesh University of Engineering and Technology (BUET)"
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText("Computer Science and Engineering (CSE)")
    ).toBeInTheDocument();
    expect(screen.getByText("3.95")).toBeInTheDocument();
    expect(screen.getByText("2104183")).toBeInTheDocument();
    expect(screen.getByText("MLOps & Systems")).toBeInTheDocument();
    expect(screen.getByText("Bangla NLP & LLMs")).toBeInTheDocument();
  });

  it("renders portfolio links, statement of purpose and prior experience", () => {
    render(
      <ApplicantDetailSheet
        application={mockApplication}
        isOpen={true}
        onClose={mockOnClose}
        onUpdated={mockOnUpdated}
      />
    );

    expect(
      screen.getByRole("link", { name: /Open Resume \/ CV/i })
    ).toHaveAttribute("href", "https://cloud.storage/resume.pdf");
    expect(
      screen.getByText(
        "Passionate about building scalable AI infrastructure."
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Built distributed pipeline for Bangla corpus collection."
      )
    ).toBeInTheDocument();
  });

  it("updates application status when triage button is clicked", async () => {
    vi.spyOn(
      recruitmentActions,
      "adminUpdateApplicationStatus"
    ).mockResolvedValue({ success: true } as any);

    render(
      <ApplicantDetailSheet
        application={mockApplication}
        isOpen={true}
        onClose={mockOnClose}
        onUpdated={mockOnUpdated}
      />
    );

    const shortlistBtn = screen.getByRole("button", { name: /Shortlist/i });
    fireEvent.click(shortlistBtn);

    expect(recruitmentActions.adminUpdateApplicationStatus).toHaveBeenCalledWith(
      "app-123",
      "shortlisted",
      "Strong candidate with top academic performance."
    );
  });

  it("onboards applicant as lab member with selected role", async () => {
    vi.spyOn(recruitmentActions, "adminAcceptAndCreateMember").mockResolvedValue({
      success: true,
      message: "Applicant successfully onboarded as Member!",
    } as any);

    render(
      <ApplicantDetailSheet
        application={mockApplication}
        isOpen={true}
        onClose={mockOnClose}
        onUpdated={mockOnUpdated}
      />
    );

    const onboardBtn = screen.getByRole("button", {
      name: /Accept & Onboard as Member/i,
    });
    fireEvent.click(onboardBtn);

    expect(recruitmentActions.adminAcceptAndCreateMember).toHaveBeenCalledWith(
      "app-123",
      "member"
    );
  });
});
