export const ACADEMIC_LEVELS = [
  { value: "undergraduate", label: "Undergraduate (B.Sc.)" },
  { value: "postgraduate", label: "Postgraduate (M.Sc.)" },
  { value: "phd", label: "PhD" },
  { value: "professional", label: "Professional" },
] as const;

export type AcademicLevel = (typeof ACADEMIC_LEVELS)[number]["value"];

export const ACADEMIC_YEARS = [
  { value: "1st Year", label: "1st Year" },
  { value: "2nd Year", label: "2nd Year" },
  { value: "3rd Year", label: "3rd Year" },
  { value: "4th Year", label: "4th Year" },
  { value: "Graduated", label: "Graduated" },
] as const;

export type AcademicYear = (typeof ACADEMIC_YEARS)[number]["value"];

export const RECRUITMENT_DIVISIONS = [
  { value: "research", label: "Research Division" },
  { value: "ict_engineering", label: "ICT & Engineering" },
  { value: "operations_admin", label: "Operations & Admin" },
] as const;

export type RecruitmentDivision = (typeof RECRUITMENT_DIVISIONS)[number]["value"];

export const EXPERIENCE_LEVELS = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
] as const;

export type ExperienceLevel = (typeof EXPERIENCE_LEVELS)[number]["value"];

export const WEEKLY_HOURS = [
  { value: "lt_5", label: "< 5 hrs" },
  { value: "5_to_10", label: "5 - 10 hrs" },
  { value: "10_to_15", label: "10 - 15 hrs" },
  { value: "gt_15", label: "> 15 hrs" },
] as const;

export type WeeklyHours = (typeof WEEKLY_HOURS)[number]["value"];

export const RECRUITMENT_STATUSES = [
  "pending",
  "under_review",
  "shortlisted",
  "accepted",
  "rejected",
] as const;

export type RecruitmentStatus = (typeof RECRUITMENT_STATUSES)[number];

export interface RecruitmentStats {
  total: number;
  pending: number;
  under_review: number;
  shortlisted: number;
  accepted: number;
  rejected: number;
}

export const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  under_review: "Under Review",
  shortlisted: "Shortlisted",
  accepted: "Accepted",
  rejected: "Rejected",
};

export const DIVISION_LABELS: Record<string, string> = {
  research: "Research Division",
  ict_engineering: "ICT & Engineering",
  operations_admin: "Operations & Admin",
};

export const WEEKLY_HOURS_LABELS: Record<string, string> = {
  lt_5: "< 5 hrs/week",
  "5_to_10": "5 - 10 hrs/week",
  "10_to_15": "10 - 15 hrs/week",
  gt_15: "> 15 hrs/week",
};

export const ACADEMIC_LEVEL_LABELS: Record<string, string> = {
  undergraduate: "Undergraduate (B.Sc.)",
  postgraduate: "Postgraduate (M.Sc.)",
  phd: "PhD",
  professional: "Professional",
};

export const RESEARCH_INTEREST_TAGS = [
  "Computer Vision & OCR",
  "Bangla NLP & LLMs",
  "Healthcare & Medical AI",
  "Bengali Speech & Audio",
  "Edge AI & Embedded Systems",
  "MLOps & Systems",
  "Generative Models",
  "Robotics & Automation",
  "Reinforcement Learning",
  "Document AI & Information Retrieval",
] as const;

export const BD_UNIVERSITIES = [
  "Bangladesh University of Engineering and Technology (BUET)",
  "University of Dhaka (DU)",
  "Shahjalal University of Science and Technology (SUST)",
  "Islamic University of Technology (IUT)",
  "Chittagong University of Engineering and Technology (CUET)",
  "Rajshahi University of Engineering and Technology (RUET)",
  "Khulna University of Engineering and Technology (KUET)",
  "Jahangirnagar University (JU)",
  "North South University (NSU)",
  "BRAC University (BRACU)",
  "Ahsanullah University of Science and Technology (AUST)",
  "United International University (UIU)",
  "American International University-Bangladesh (AIUB)",
  "East West University (EWU)",
  "Independent University, Bangladesh (IUB)",
  "Military Institute of Science and Technology (MIST)",
  "Daffodil International University (DIU)",
  "Rajshahi University (RU)",
  "University of Chittagong (CU)",
  "Bangladesh University of Professionals (BUP)",
  "Jagannath University (JnU)",
  "Khulna University (KU)",
  "Bangladesh Agricultural University (BAU)",
  "Sher-e-Bangla Agricultural University (SAU)",
  "Bangabandhu Sheikh Mujibur Rahman Agricultural University (BSMRAU)",
  "Sylhet Agricultural University (SAU-Sylhet)",
  "Hajee Mohammad Danesh Science and Technology University (HSTU)",
  "Mawlana Bhashani Science and Technology University (MBSTU)",
  "Noakhali Science and Technology University (NSTU)",
  "Jashore University of Science and Technology (JUST)",
  "Patuakhali Science and Technology University (PSTU)",
  "Dhaka University of Engineering & Technology (DUET)",
] as const;

export const BD_DEPARTMENTS = [
  "Computer Science and Engineering (CSE)",
  "Electrical and Electronic Engineering (EEE)",
  "Software Engineering (SWE)",
  "Data Science & Artificial Intelligence",
  "Information and Communication Technology (ICT)",
  "Biomedical Engineering (BME)",
  "Mathematics",
  "Statistics",
  "Physics",
  "Medicine (MBBS)",
  "Bachelor of Business Administration (BBA)",
  "Industrial and Production Engineering (IPE)",
  "Mechanical Engineering (ME)",
  "Civil Engineering (CE)",
] as const;
