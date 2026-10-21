// @vitest-environment jsdom
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import RecruitmentAdminView from "./RecruitmentAdminView";

vi.mock("react-hot-toast", () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("./ApplicantDetailSheet", () => ({
  default: ({ application, isOpen, onClose }: any) =>
    isOpen && application ? (
      <div data-testid="detail-sheet">
        <span>{application.statementOfPurpose}</span>
        <button onClick={onClose}>Close Sheet</button>
      </div>
    ) : null,
}));

vi.mock("@/actions/recruitment.action", () => ({
  adminGetRecruitmentApplications: vi.fn().mockResolvedValue({
    success: true,
    data: {
      applications: [],
      stats: {
        total: 0,
        pending: 0,
        under_review: 0,
        shortlisted: 0,
        accepted: 0,
        rejected: 0,
      },
    },
  }),
  adminUpdateApplicationStatus: vi.fn().mockResolvedValue({ success: true }),
  adminAcceptAndCreateMember: vi.fn().mockResolvedValue({ success: true }),
}));

describe("RecruitmentAdminView", () => {
  const initialApplications = [
    {
      _id: "app-1",
      name: "Tanzim Hasan",
      email: "tanzim@example.com",
      phone: "+8801700000001",
      institution: "Dhaka University",
      department: "CSE",
      academicLevel: "undergraduate",
      expectedGraduation: "2026",
      division: "research",
      experienceLevel: "intermediate",
      weeklyHours: "10_to_15",
      cvLink: "https://drive.google.com/test",
      statementOfPurpose: "Passionate about NLP research.",
      status: "pending",
      createdAt: new Date().toISOString(),
    },
  ];

  const initialStats = {
    total: 1,
    pending: 1,
    under_review: 0,
    shortlisted: 0,
    accepted: 0,
    rejected: 0,
  };

  it("renders applicant information in table", () => {
    render(
      <RecruitmentAdminView
        initialApplications={initialApplications}
        initialStats={initialStats}
      />
    );

    expect(screen.getByText("Tanzim Hasan")).toBeInTheDocument();
    expect(screen.getByText("tanzim@example.com")).toBeInTheDocument();
    expect(screen.getByText("Dhaka University")).toBeInTheDocument();
  });

  it("opens review sheet when Review button is clicked", () => {
    render(
      <RecruitmentAdminView
        initialApplications={initialApplications}
        initialStats={initialStats}
      />
    );

    const reviewBtn = screen.getByRole("button", { name: /Review/i });
    fireEvent.click(reviewBtn);

    expect(
      screen.getByText(/Passionate about NLP research/i)
    ).toBeInTheDocument();
  });
});
