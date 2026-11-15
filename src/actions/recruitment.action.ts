"use server";

import connectDB from "@/lib/db";
import { requireAdmin } from "@/lib/utility";
import { getCurrentUser } from "@/lib/auth";
import { RecruitmentApplication } from "@/models/recruitmentApplication.model";
import { User } from "@/models/user.model";
import { Counter } from "@/models/counter.model";
import { formatReferenceCode } from "@/lib/referenceCode";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { RecruitmentStatus, RecruitmentStats } from "@/constants/recruitment";

const applicationSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
  email: z.string().trim().email("Invalid email address."),
  phone: z.string().trim().min(6, "Phone number is required."),
  institution: z.string().trim().min(2, "Institution is required."),
  department: z.string().trim().min(2, "Department is required."),
  academicLevel: z.enum(["undergraduate", "postgraduate", "phd", "professional"]),
  expectedGraduation: z.string().trim().min(2, "Graduation year or session is required."),
  studentId: z.string().trim().optional(),
  academicYear: z.string().trim().optional(),
  cgpa: z.string().trim().optional(),
  division: z.enum(["research", "ict_engineering", "operations_admin"]),
  researchInterests: z.array(z.string()).default([]),
  experienceLevel: z.enum(["beginner", "intermediate", "advanced"]),
  weeklyHours: z.enum(["lt_5", "5_to_10", "10_to_15", "gt_15"]),
  github: z.string().trim().url("Invalid GitHub URL.").or(z.literal("")).optional(),
  linkedin: z.string().trim().url("Invalid LinkedIn URL.").or(z.literal("")).optional(),
  portfolio: z.string().trim().url("Invalid portfolio URL.").or(z.literal("")).optional(),
  cvLink: z.string().trim().url("Valid CV/Resume cloud link is required."),
  statementOfPurpose: z.string().trim().min(20, "Statement of purpose must be at least 20 characters."),
  priorExperience: z.string().trim().optional(),
});

export type RecruitmentInput = z.infer<typeof applicationSchema>;

type ActionResult<T> = { success: boolean; message: string; data?: T };

export async function submitRecruitmentApplication(rawInput: unknown) {
  try {
    const { user } = await getCurrentUser();
    if (!user) {
      return { success: false, message: "Please log in to apply." };
    }

    const parseResult = applicationSchema.safeParse(rawInput);
    if (!parseResult.success) {
      return {
        success: false,
        message: parseResult.error.issues[0]?.message || "Validation failed.",
      };
    }

    await connectDB();
    const data = parseResult.data;
    const normalizedEmail = data.email.toLowerCase();

    const existingActive = await RecruitmentApplication.findOne({
      email: normalizedEmail,
      status: { $in: ["pending", "under_review", "shortlisted"] },
    }).lean();

    if (existingActive) {
      return {
        success: false,
        message: "An active recruitment application is already under review for this email.",
      };
    }

    const year = new Date().getFullYear();
    const counter = await Counter.findOneAndUpdate(
      { _id: `recruitment-${year}` },
      { $inc: { seq: 1 } },
      { new: true, upsert: true },
    ).lean();
    if (!counter) throw new Error("Could not generate a reference code.");
    const referenceCode = formatReferenceCode(year, counter.seq);

    const application = await RecruitmentApplication.create({
      ...data,
      email: normalizedEmail,
      referenceCode,
    });

    return {
      success: true,
      message: "Application submitted successfully.",
      data: { id: application._id.toString(), referenceCode },
    };
  } catch (error: any) {
    return {
      success: false,
      message: error?.message || "Failed to submit recruitment application.",
    };
  }
}

export async function adminGetRecruitmentApplications(params?: {
  search?: string;
  status?: string;
  division?: string;
}) {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) {
      return auth.response;
    }

    await connectDB();

    const query: Record<string, any> = {};

    if (params?.status && params.status !== "all") {
      query.status = params.status;
    }

    if (params?.division && params.division !== "all") {
      query.division = params.division;
    }

    if (params?.search && params.search.trim()) {
      const searchRegex = { $regex: params.search.trim(), $options: "i" };
      query.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { institution: searchRegex },
        { department: searchRegex },
        { referenceCode: searchRegex },
      ];
    }

    const [applications, rawCounts] = await Promise.all([
      RecruitmentApplication.find(query)
        .sort({ createdAt: -1 })
        .populate("reviewedBy", "name email")
        .lean(),
      RecruitmentApplication.aggregate([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const stats: RecruitmentStats = {
      total: 0,
      pending: 0,
      under_review: 0,
      shortlisted: 0,
      accepted: 0,
      rejected: 0,
    };

    rawCounts.forEach((item: { _id: string; count: number }) => {
      if (item._id && item._id in stats) {
        (stats as any)[item._id] = item.count;
      }
      stats.total += item.count;
    });

    const sanitized = applications.map((app: any) => ({
      ...app,
      _id: app._id.toString(),
      reviewedBy: app.reviewedBy
        ? {
            _id: app.reviewedBy._id?.toString(),
            name: app.reviewedBy.name,
            email: app.reviewedBy.email,
          }
        : null,
      createdAt: app.createdAt ? new Date(app.createdAt).toISOString() : null,
      updatedAt: app.updatedAt ? new Date(app.updatedAt).toISOString() : null,
      reviewedAt: app.reviewedAt ? new Date(app.reviewedAt).toISOString() : null,
    }));

    return {
      success: true,
      data: {
        applications: sanitized,
        stats,
      },
    };
  } catch (error: any) {
    return {
      success: false,
      message: error?.message || "Failed to fetch recruitment applications.",
    };
  }
}

export async function adminUpdateApplicationStatus(
  applicationId: string,
  status: RecruitmentStatus,
  reviewerNotes?: string
): Promise<ActionResult<{ _id: string; status: RecruitmentStatus }>> {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) {
      return auth.response;
    }

    await connectDB();

    const updatePayload: Record<string, any> = {
      status,
      reviewedBy: (auth.user as any)?._id || (auth.user as any)?.id,
      reviewedAt: new Date(),
    };

    if (typeof reviewerNotes === "string") {
      updatePayload.reviewerNotes = reviewerNotes.trim();
    }

    const updated = await RecruitmentApplication.findByIdAndUpdate(
      applicationId,
      { $set: updatePayload },
      { new: true }
    ).lean();

    if (!updated) {
      return { success: false, message: "Application not found." };
    }

    revalidatePath("/admin/recruitment");

    return {
      success: true,
      message: "Application status updated successfully.",
      data: {
        _id: updated._id.toString(),
        status: updated.status,
      },
    };
  } catch (error: any) {
    return {
      success: false,
      message: error?.message || "Failed to update application status.",
    };
  }
}

export async function adminAcceptAndCreateMember(
  applicationId: string,
  role: "member" | "advisor" | "core_panel" = "member"
): Promise<ActionResult<{ memberId: string; createdNewUser: boolean }>> {
  try {
    const auth = await requireAdmin();
    if (!auth.authorized) {
      return auth.response;
    }

    await connectDB();

    const application = await RecruitmentApplication.findById(applicationId);
    if (!application) {
      return { success: false, message: "Application not found." };
    }

    let user = await (User as any).findOne({ email: application.email });
    let createdNewUser = false;

    if (!user) {
      const generatedPassword = `ML-${Math.random().toString(36).slice(-8)}!`;
      user = await (User as any).create({
        name: application.name,
        email: application.email,
        password: generatedPassword,
        university: application.institution,
        department: application.department,
        designation: application.academicLevel,
        role,
        researchInterests: application.researchInterests || [],
        socialLinks: {
          github: application.github || "",
          linkedin: application.linkedin || "",
          googleScholar: application.portfolio || "",
        },
      });
      createdNewUser = true;
    } else {
      user.role = role;
      if (application.institution && !user.university) {
        user.university = application.institution;
      }
      if (application.department && !user.department) {
        user.department = application.department;
      }
      await user.save();
    }

    application.status = "accepted";
    application.reviewedBy = (auth.user as any)?._id || (auth.user as any)?.id;
    application.reviewedAt = new Date();
    await application.save();

    revalidatePath("/admin/recruitment");
    revalidatePath("/admin/members");
    revalidatePath("/members");

    return {
      success: true,
      message: createdNewUser
        ? `Application accepted and new member profile created (${user.memberId}).`
        : `Application accepted and existing member role updated to ${role}.`,
      data: {
        memberId: user.memberId,
        createdNewUser,
      },
    };
  } catch (error: any) {
    return {
      success: false,
      message: error?.message || "Failed to accept application and create member.",
    };
  }
}
