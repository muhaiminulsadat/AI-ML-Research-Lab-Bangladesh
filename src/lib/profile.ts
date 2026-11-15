export type ProfileEnrollment = {
  _id: string;
  progress?: number;
  isCompleted?: boolean;
  course: {
    _id: string;
    title: string;
    thumbnail?: string;
    difficulty?: string;
  };
};

export type ProfileUser = {
  id: string;
  name: string;
  email: string;
  role?: string | null;
  memberId?: string | null;
  university?: string | null;
  department?: string | null;
  designation?: string | null;
  bio?: string | null;
  profileImage?: string | null;
  createdAt?: string | Date | null;
  researchInterests: string[];
  socialLinks: { github?: string; linkedin?: string; googleScholar?: string };
};

export type EnrollmentSummary = {
  enrolled: number;
  completed: number;
  avgProgress: number;
};

export function getInitials(name?: string | null): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  return parts
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function summarizeEnrollments(list: ProfileEnrollment[] = []): EnrollmentSummary {
  const enrolled = list.length;
  const completed = list.filter((item) => item.isCompleted).length;
  const total = list.reduce((sum, item) => sum + Math.min(Math.max(item.progress ?? 0, 0), 100), 0);
  return {
    enrolled,
    completed,
    avgProgress: enrolled ? Math.round(total / enrolled) : 0,
  };
}

export function formatMemberSince(value?: string | Date | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
}
