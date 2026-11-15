import mongoose, {Schema, Document, Model} from "mongoose";
import {DIVISION_VALUES, type RecruitmentDivision} from "@/constants/recruitment";

export interface IRecruitmentApplication extends Document {
  name: string;
  email: string;
  phone: string;
  institution: string;
  department: string;
  academicLevel: "undergraduate" | "postgraduate" | "phd" | "professional";
  expectedGraduation: string;
  studentId?: string;
  academicYear?: string;
  cgpa?: string;
  division: RecruitmentDivision;
  researchInterests: string[];
  experienceLevel: "beginner" | "intermediate" | "advanced";
  weeklyHours: "lt_5" | "5_to_10" | "10_to_15" | "gt_15";
  github?: string;
  linkedin?: string;
  portfolio?: string;
  cvLink: string;
  statementOfPurpose: string;
  priorExperience?: string;
  referenceCode?: string;
  status: "pending" | "under_review" | "shortlisted" | "accepted" | "rejected";
  reviewedBy?: mongoose.Types.ObjectId | null;
  reviewedAt?: Date | null;
  reviewerNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const recruitmentApplicationSchema = new Schema<IRecruitmentApplication>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    institution: {
      type: String,
      required: true,
      trim: true,
    },
    department: {
      type: String,
      required: true,
      trim: true,
    },
    academicLevel: {
      type: String,
      enum: ["undergraduate", "postgraduate", "phd", "professional"],
      required: true,
    },
    expectedGraduation: {
      type: String,
      required: true,
      trim: true,
    },
    studentId: {
      type: String,
      trim: true,
    },
    academicYear: {
      type: String,
      trim: true,
    },
    cgpa: {
      type: String,
      trim: true,
    },
    division: {
      type: String,
      enum: [...DIVISION_VALUES],
      required: true,
      index: true,
    },
    researchInterests: {
      type: [String],
      default: [],
    },
    experienceLevel: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      required: true,
    },
    weeklyHours: {
      type: String,
      enum: ["lt_5", "5_to_10", "10_to_15", "gt_15"],
      required: true,
    },
    github: {
      type: String,
      trim: true,
    },
    linkedin: {
      type: String,
      trim: true,
    },
    portfolio: {
      type: String,
      trim: true,
    },
    cvLink: {
      type: String,
      required: true,
      trim: true,
    },
    statementOfPurpose: {
      type: String,
      required: true,
      trim: true,
    },
    priorExperience: {
      type: String,
      trim: true,
    },
    referenceCode: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["pending", "under_review", "shortlisted", "accepted", "rejected"],
      default: "pending",
      index: true,
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    reviewerNotes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
    collection: "recruitment_applications",
  },
);

export const RecruitmentApplication: Model<IRecruitmentApplication> =
  mongoose.models.RecruitmentApplication ||
  mongoose.model<IRecruitmentApplication>(
    "RecruitmentApplication",
    recruitmentApplicationSchema,
  );
