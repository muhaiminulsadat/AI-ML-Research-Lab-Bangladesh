'use server';

import { cache } from 'react';
import connectDB from '@/lib/db';
import { QuestionBank } from '@/models/quiz/QuestionBank';
import { WorkshopQuiz } from '@/models/quiz/WorkshopQuiz';
import { requireAdmin } from '@/lib/utility';

export interface CreateQuestionInput {
  stem: string;
  type: 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE' | 'TRUE_FALSE';
  options: Array<{ id: string; text: string; isCorrect: boolean }>;
  topic: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  defaultMarks?: number;
  negativePenalty?: number;
  imageUrl?: string;
  explanation?: string;
}

export interface QuestionFilterInput {
  topic?: string;
  search?: string;
  difficulty?: string;
  page?: number;
  limit?: number;
}

export async function createQuestionAction(input: CreateQuestionInput) {
  try {
    const authCheck = await requireAdmin();
    if (!authCheck.authorized) {
      return { success: false, error: 'Unauthorized. Admin privileges required.' };
    }

    await connectDB();
    if (!input.stem || !input.topic || !input.options || input.options.length === 0) {
      return { success: false, error: 'Stem, topic, and options are required.' };
    }

    const question = await QuestionBank.create({
      stem: input.stem,
      type: input.type,
      options: input.options,
      topic: input.topic,
      difficulty: input.difficulty || 'MEDIUM',
      defaultMarks: input.defaultMarks ?? 2.0,
      negativePenalty: input.negativePenalty ?? 0.0,
      imageUrl: input.imageUrl,
      explanation: input.explanation,
    });

    const plainQuestion = JSON.parse(JSON.stringify(question.toObject()));
    plainQuestion._id = plainQuestion._id.toString();

    return { success: true, data: plainQuestion };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to create question' };
  }
}

export async function updateQuestionAction(id: string, input: Partial<CreateQuestionInput>) {
  try {
    const authCheck = await requireAdmin();
    if (!authCheck.authorized) {
      return { success: false, error: 'Unauthorized. Admin privileges required.' };
    }

    await connectDB();
    if (!id) {
      return { success: false, error: 'Question ID is required.' };
    }

    const updated = await QuestionBank.findByIdAndUpdate(
      id,
      {
        $set: {
          ...(input.stem && { stem: input.stem }),
          ...(input.type && { type: input.type }),
          ...(input.options && { options: input.options }),
          ...(input.topic && { topic: input.topic }),
          ...(input.difficulty && { difficulty: input.difficulty }),
          ...(input.defaultMarks !== undefined && { defaultMarks: input.defaultMarks }),
          ...(input.negativePenalty !== undefined && { negativePenalty: input.negativePenalty }),
          ...(input.imageUrl !== undefined && { imageUrl: input.imageUrl }),
          ...(input.explanation !== undefined && { explanation: input.explanation }),
        },
      },
      { new: true }
    ).lean();

    if (!updated) {
      return { success: false, error: 'Question not found' };
    }

    if (input.defaultMarks !== undefined) {
      const affectedQuizzes = await WorkshopQuiz.find({ questionIds: id });
      for (const quiz of affectedQuizzes) {
        const qDocs = await QuestionBank.find({ _id: { $in: quiz.questionIds } }).lean();
        const newTotal = qDocs.reduce((sum: any, q: any) => sum + (q.defaultMarks || 0), 0);
        await WorkshopQuiz.findByIdAndUpdate(quiz._id, { totalMarks: newTotal });
      }
    }

    const plain = JSON.parse(JSON.stringify(updated));
    plain._id = plain._id.toString();

    return { success: true, data: plain };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to update question' };
  }
}

export const getQuestionsAction = cache(async function getQuestionsAction(filter: QuestionFilterInput = {}) {
  try {
    const authCheck = await requireAdmin();
    if (!authCheck.authorized) {
      return { success: false, error: 'Unauthorized. Admin privileges required.' };
    }

    await connectDB();

    const query: any = {};
    if (filter.topic && filter.topic !== 'ALL') {
      query.topic = filter.topic;
    }
    if (filter.difficulty && filter.difficulty !== 'ALL') {
      query.difficulty = filter.difficulty;
    }
    if (filter.search) {
      query.$or = [
        { stem: { $regex: filter.search, $options: 'i' } },
        { topic: { $regex: filter.search, $options: 'i' } },
      ];
    }

    const page = filter.page || 1;
    const limit = filter.limit || 50;
    const skip = (page - 1) * limit;

    const [questions, total] = await Promise.all([
      QuestionBank.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      QuestionBank.countDocuments(query),
    ]);

    const formattedQuestions = questions.map((q: any) => ({
      ...q,
      _id: q._id.toString(),
    }));

    const topics = await QuestionBank.distinct('topic');

    return {
      success: true,
      data: JSON.parse(JSON.stringify(formattedQuestions)),
      total,
      topics: JSON.parse(JSON.stringify(topics)),
      page,
      totalPages: Math.ceil(total / limit),
    };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to fetch questions' };
  }
});

export async function bulkImportQuestionsAction(questions: CreateQuestionInput[]) {
  try {
    const authCheck = await requireAdmin();
    if (!authCheck.authorized) {
      return { success: false, error: 'Unauthorized. Admin privileges required.' };
    }

    await connectDB();

    if (!Array.isArray(questions) || questions.length === 0) {
      return { success: false, error: 'Array of valid questions is required' };
    }

    const docsToInsert = questions.map((q) => ({
      stem: q.stem,
      type: q.type || 'SINGLE_CHOICE',
      options: q.options,
      topic: q.topic || 'General',
      difficulty: q.difficulty || 'MEDIUM',
      defaultMarks: q.defaultMarks ?? 2.0,
      negativePenalty: q.negativePenalty ?? 0.0,
      imageUrl: q.imageUrl || '',
      explanation: q.explanation || '',
    }));

    const inserted = await QuestionBank.insertMany(docsToInsert);

    return {
      success: true,
      importedCount: inserted.length,
    };
  } catch (error: any) {
    return { success: false, error: error.message || 'Bulk import failed' };
  }
}

export async function deleteQuestionAction(id: string) {
  try {
    const authCheck = await requireAdmin();
    if (!authCheck.authorized) {
      return { success: false, error: 'Unauthorized. Admin privileges required.' };
    }

    await connectDB();
    await QuestionBank.findByIdAndDelete(id);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to delete question' };
  }
}
