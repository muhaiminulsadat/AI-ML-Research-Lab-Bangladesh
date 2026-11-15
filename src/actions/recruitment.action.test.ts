import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  submitRecruitmentApplication,
  adminGetRecruitmentApplications,
  adminUpdateApplicationStatus,
  adminAcceptAndCreateMember,
} from "./recruitment.action";

const {
  mockRequireAdmin,
  mockApplicationFindOne,
  mockApplicationCreate,
  mockApplicationFind,
  mockApplicationAggregate,
  mockApplicationFindByIdAndUpdate,
  mockApplicationFindById,
  mockUserFindOne,
  mockUserCreate,
  mockRevalidatePath,
  mockCounterFindOneAndUpdate,
  mockGetCurrentUser,
} = vi.hoisted(() => ({
  mockRequireAdmin: vi.fn(),
  mockApplicationFindOne: vi.fn(),
  mockApplicationCreate: vi.fn(),
  mockApplicationFind: vi.fn(),
  mockApplicationAggregate: vi.fn(),
  mockApplicationFindByIdAndUpdate: vi.fn(),
  mockApplicationFindById: vi.fn(),
  mockUserFindOne: vi.fn(),
  mockUserCreate: vi.fn(),
  mockRevalidatePath: vi.fn(),
  mockCounterFindOneAndUpdate: vi.fn(),
  mockGetCurrentUser: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  default: vi.fn().mockResolvedValue({}),
}));

vi.mock("next/cache", () => ({
  revalidatePath: (path: string) => mockRevalidatePath(path),
}));

vi.mock("@/lib/auth", () => ({
  getCurrentUser: () => mockGetCurrentUser(),
}));

vi.mock("@/lib/utility", () => ({
  requireAdmin: () => mockRequireAdmin(),
}));

vi.mock("@/models/recruitmentApplication.model", () => ({
  RecruitmentApplication: {
    findOne: (...args: any[]) => mockApplicationFindOne(...args),
    create: (...args: any[]) => mockApplicationCreate(...args),
    find: (...args: any[]) => mockApplicationFind(...args),
    aggregate: (...args: any[]) => mockApplicationAggregate(...args),
    findByIdAndUpdate: (...args: any[]) => mockApplicationFindByIdAndUpdate(...args),
    findById: (...args: any[]) => mockApplicationFindById(...args),
  },
}));

vi.mock("@/models/counter.model", () => ({
  Counter: {
    findOneAndUpdate: (...args: any[]) => mockCounterFindOneAndUpdate(...args),
  },
}));

vi.mock("@/models/user.model", () => ({
  User: {
    findOne: (...args: any[]) => mockUserFindOne(...args),
    create: (...args: any[]) => mockUserCreate(...args),
  },
}));

describe("recruitment.action", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetCurrentUser.mockResolvedValue({ user: { id: "user_1", email: "ayesha@example.com" } });
  });

  const validPayload = {
    name: "Ayesha Rahman",
    email: "ayesha@example.com",
    phone: "+8801700000000",
    institution: "BUET",
    department: "Computer Science and Engineering",
    academicLevel: "undergraduate" as const,
    academicYear: "3rd Year",
    expectedGraduation: "2027",
    studentId: "1905001",
    cgpa: "3.85",
    division: "research" as const,
    researchInterests: ["Computer Vision & OCR", "Bangla NLP & LLMs"],
    experienceLevel: "intermediate" as const,
    weeklyHours: "10_to_15" as const,
    github: "https://github.com/ayesha",
    linkedin: "https://linkedin.com/in/ayesha",
    portfolio: "https://ayesha.dev",
    cvLink: "https://drive.google.com/file/d/xyz/view",
    statementOfPurpose: "Passionate about applying generative models to biomedical imaging.",
    priorExperience: "Published a workshop paper on segmentation.",
  };

  it("rejects submission when the user is not logged in", async () => {
    mockGetCurrentUser.mockResolvedValueOnce({ user: null });

    const res = await submitRecruitmentApplication(validPayload);
    expect(res.success).toBe(false);
    expect(res.message).toBe("Please log in to apply.");
    expect(mockApplicationFindOne).not.toHaveBeenCalled();
    expect(mockApplicationCreate).not.toHaveBeenCalled();
  });

  it("fails submission when required fields are invalid or missing", async () => {
    const res = await submitRecruitmentApplication({
      ...validPayload,
      email: "invalid-email",
    });
    expect(res.success).toBe(false);
    expect(res.message).toBe("Invalid email address.");
  });

  it("rejects legacy and unknown divisions before touching the database", async () => {
    for (const division of ["ict_engineering", "operations_admin", "directors"]) {
      const res = await submitRecruitmentApplication({ ...validPayload, division: division as "research" });
      expect(res.success).toBe(false);
    }
    expect(mockApplicationFindOne).not.toHaveBeenCalled();
  });

  it("accepts every current division", async () => {
    for (const division of ["administration", "research", "ict", "law", "executives"] as const) {
      mockApplicationFindOne.mockReturnValueOnce({ lean: vi.fn().mockResolvedValueOnce({ _id: "x", status: "pending" }) });
      const res = await submitRecruitmentApplication({ ...validPayload, division });
      expect(res.message).toContain("already under review");
    }
  });

  it("rejects submission if active application already exists for email", async () => {
    mockApplicationFindOne.mockReturnValueOnce({
      lean: vi.fn().mockResolvedValueOnce({ _id: "existing_1", status: "pending" }),
    });

    const res = await submitRecruitmentApplication(validPayload);
    expect(res.success).toBe(false);
    expect(res.message).toContain("already under review");
  });

  it("submits application successfully when payload is valid", async () => {
    mockApplicationFindOne.mockReturnValueOnce({
      lean: vi.fn().mockResolvedValueOnce(null),
    });
    mockCounterFindOneAndUpdate.mockReturnValueOnce({
      lean: vi.fn().mockResolvedValueOnce({ _id: "recruitment-2026", seq: 42 }),
    });
    mockApplicationCreate.mockResolvedValueOnce({
      _id: { toString: () => "created_app_1" },
    });

    const year = new Date().getFullYear();
    const expectedCode = `RCT-${String(year % 100).padStart(2, "0")}-0042`;
    const res = await submitRecruitmentApplication(validPayload);
    expect(res.success).toBe(true);
    expect(res.data?.id).toBe("created_app_1");
    expect(res.data?.referenceCode).toBe(expectedCode);
    expect(mockCounterFindOneAndUpdate).toHaveBeenCalledWith(
      { _id: `recruitment-${year}` },
      { $inc: { seq: 1 } },
      { new: true, upsert: true },
    );
    expect(mockApplicationCreate).toHaveBeenCalledWith(expect.objectContaining({ referenceCode: expectedCode }));
  });

  it("fails without creating an application when the counter cannot be read", async () => {
    mockApplicationFindOne.mockReturnValueOnce({
      lean: vi.fn().mockResolvedValueOnce(null),
    });
    mockCounterFindOneAndUpdate.mockReturnValueOnce({
      lean: vi.fn().mockResolvedValueOnce(null),
    });

    const res = await submitRecruitmentApplication(validPayload);
    expect(res.success).toBe(false);
    expect(res.message).toBe("Could not generate a reference code.");
    expect(mockApplicationCreate).not.toHaveBeenCalled();
  });

  it("blocks non-admin users from fetching applications", async () => {
    mockRequireAdmin.mockResolvedValueOnce({
      authorized: false,
      response: { success: false, message: "Unauthorized." },
    });

    const res = await adminGetRecruitmentApplications();
    expect(res.success).toBe(false);
    expect(res.message).toBe("Unauthorized.");
  });

  it("returns applications and stats for authorized admin", async () => {
    mockRequireAdmin.mockResolvedValueOnce({
      authorized: true,
      user: { _id: "admin_id", role: "admin" },
    });

    mockApplicationFind.mockReturnValueOnce({
      sort: vi.fn().mockReturnValueOnce({
        populate: vi.fn().mockReturnValueOnce({
          lean: vi.fn().mockResolvedValueOnce([
            {
              _id: { toString: () => "app_1" },
              name: "Ayesha Rahman",
              email: "ayesha@example.com",
              status: "pending",
              division: "research",
              createdAt: new Date("2026-01-01"),
            },
          ]),
        }),
      }),
    });

    mockApplicationAggregate.mockResolvedValueOnce([
      { _id: "pending", count: 1 },
    ]);

    const res = await adminGetRecruitmentApplications();
    expect(res.success).toBe(true);
    expect(res.data?.applications).toHaveLength(1);
    expect(res.data?.stats.pending).toBe(1);
  });

  it("updates application status when authorized", async () => {
    mockRequireAdmin.mockResolvedValueOnce({
      authorized: true,
      user: { _id: "admin_id", role: "admin" },
    });

    mockApplicationFindByIdAndUpdate.mockReturnValueOnce({
      lean: vi.fn().mockResolvedValueOnce({
        _id: { toString: () => "app_1" },
        status: "shortlisted",
      }),
    });

    const res = await adminUpdateApplicationStatus("app_1", "shortlisted", "Strong CV");
    expect(res.success).toBe(true);
    expect(res.data?.status).toBe("shortlisted");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/admin/recruitment");
  });

  it("accepts application and creates member account", async () => {
    mockRequireAdmin.mockResolvedValueOnce({
      authorized: true,
      user: { _id: "admin_id", role: "admin" },
    });

    const mockAppDoc = {
      _id: "app_1",
      name: "Ayesha Rahman",
      email: "ayesha@example.com",
      institution: "BUET",
      department: "CSE",
      academicLevel: "undergraduate",
      researchInterests: ["Bangla NLP & LLMs"],
      github: "https://github.com/ayesha",
      linkedin: "https://linkedin.com/in/ayesha",
      portfolio: "",
      status: "pending",
      reviewedBy: null,
      reviewedAt: null,
      save: vi.fn().mockResolvedValue(true),
    };

    mockApplicationFindById.mockResolvedValueOnce(mockAppDoc);
    mockUserFindOne.mockResolvedValueOnce(null);
    mockUserCreate.mockResolvedValueOnce({
      memberId: "ML-0042",
      save: vi.fn(),
    });

    const res = await adminAcceptAndCreateMember("app_1", "member");
    expect(res.success).toBe(true);
    expect(res.data?.memberId).toBe("ML-0042");
    expect(mockAppDoc.status).toBe("accepted");
  });
});
