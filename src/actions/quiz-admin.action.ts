'use server';

import { cache } from 'react';
import connectDB from '@/lib/db';
import { WorkshopQuiz, QuizState, IQuizSettings } from '@/models/quiz/WorkshopQuiz';
import { QuestionBank } from '@/models/quiz/QuestionBank';
import { QuizAttempt } from '@/models/quiz/QuizAttempt';
import { AttemptAnswer } from '@/models/quiz/AttemptAnswer';
import { requireAdmin } from '@/lib/utility';

export interface CreateQuizInput {
  title: string;
  description?: string;
  code: string;
  durationMinutes: number;
  questionIds: string[];
  settings?: Partial<IQuizSettings>;
}

export async function createQuizAction(input: CreateQuizInput) {
  try {
    const authCheck = await requireAdmin();
    if (!authCheck.authorized) {
      return { success: false, error: 'Unauthorized. Admin privileges required.' };
    }

    await connectDB();

    if (!input.title || !input.code || !input.durationMinutes) {
      return { success: false, error: 'Title, code, and duration are required.' };
    }

    const cleanCode = input.code.trim().toUpperCase();
    const existing = await WorkshopQuiz.findOne({ code: cleanCode }).lean();
    if (existing) {
      return { success: false, error: `Quiz code "${cleanCode}" is already in use. Please enter another code.` };
    }

    const questions = await QuestionBank.find({ _id: { $in: input.questionIds } }).lean();
    const totalMarks = questions.reduce((sum, q) => sum + (q.defaultMarks || 0), 0);

    const quiz = await WorkshopQuiz.create({
      title: input.title,
      description: input.description || '',
      code: cleanCode,
      durationMinutes: input.durationMinutes,
      questionIds: input.questionIds,
      totalMarks,
      state: 'DRAFT',
      createdBy: authCheck.user?.id,
      settings: {
        shuffleQuestions: true,
        shuffleOptions: true,
        requireEmail: true,
        requireInstitution: false,
        showLeaderboard: true,
        releaseAnswersOnClose: true,
        multiSelectScoring: 'PARTIAL_CREDIT',
        feedbackMode: 'IMMEDIATE_SCORE',
        ...input.settings,
      },
    });

    const plainQuiz = JSON.parse(JSON.stringify(quiz.toObject()));
    plainQuiz._id = plainQuiz._id.toString();

    return { success: true, data: plainQuiz };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to create quiz' };
  }
}

export const getAdminQuizzesAction = cache(async function getAdminQuizzesAction() {
  try {
    const authCheck = await requireAdmin();
    if (!authCheck.authorized) {
      return { success: false, error: 'Unauthorized. Admin privileges required.' };
    }

    await connectDB();

    const quizzes = await WorkshopQuiz.find().sort({ createdAt: -1 }).lean();

    const formattedQuizzes = quizzes.map((q: any) => ({
      ...q,
      _id: q._id.toString(),
      questionCount: q.questionIds ? q.questionIds.length : 0,
    }));

    return { success: true, data: JSON.parse(JSON.stringify(formattedQuizzes)) };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to fetch quizzes' };
  }
});

export async function getQuizByIdAction(id: string) {
  try {
    const authCheck = await requireAdmin();
    if (!authCheck.authorized) {
      return { success: false, error: 'Unauthorized. Admin privileges required.' };
    }

    await connectDB();

    const quiz = await WorkshopQuiz.findById(id).populate('questionIds').lean();
    if (!quiz) {
      return { success: false, error: 'Quiz not found' };
    }

    const formattedQuiz = {
      ...quiz,
      _id: quiz._id.toString(),
      questionIds: ((quiz.questionIds as any[]) || []).map((q) => ({
        ...q,
        _id: q._id ? q._id.toString() : q,
      })),
    };

    return { success: true, data: JSON.parse(JSON.stringify(formattedQuiz)) };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to fetch quiz' };
  }
}

export async function updateQuizAction(id: string, updates: Partial<CreateQuizInput> & { state?: QuizState }) {
  try {
    const authCheck = await requireAdmin();
    if (!authCheck.authorized) {
      return { success: false, error: 'Unauthorized. Admin privileges required.' };
    }

    await connectDB();

    const updateDoc: any = { ...updates };
    if (updates.code) {
      updateDoc.code = updates.code.trim().toUpperCase();
    }

    if (updates.questionIds) {
      const questions = await QuestionBank.find({ _id: { $in: updates.questionIds } }).lean();
      updateDoc.totalMarks = questions.reduce((sum, q) => sum + (q.defaultMarks || 0), 0);
    }

    const updatedQuiz = await WorkshopQuiz.findByIdAndUpdate(id, updateDoc, { new: true }).lean();
    if (!updatedQuiz) {
      return { success: false, error: 'Quiz not found' };
    }

    const formattedQuiz = {
      ...updatedQuiz,
      _id: updatedQuiz._id.toString(),
    };

    return { success: true, data: JSON.parse(JSON.stringify(formattedQuiz)) };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to update quiz' };
  }
}

export async function updateQuizStateAction(quizId: string, state: QuizState) {
  try {
    const authCheck = await requireAdmin();
    if (!authCheck.authorized) {
      return { success: false, error: 'Unauthorized. Admin privileges required.' };
    }

    await connectDB();
    const updated = await WorkshopQuiz.findByIdAndUpdate(quizId, { state }, { new: true }).lean();
    if (!updated) return { success: false, error: 'Quiz not found' };

    return {
      success: true,
      data: JSON.parse(JSON.stringify({ ...updated, _id: updated._id.toString() })),
    };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to update state' };
  }
}

export async function getLiveControlRoomDataAction(quizId: string) {
  try {
    const authCheck = await requireAdmin();
    if (!authCheck.authorized) {
      return { success: false, error: 'Unauthorized. Admin privileges required.' };
    }

    await connectDB();

    const quiz = await WorkshopQuiz.findById(quizId).populate('questionIds').lean();
    if (!quiz) return { success: false, error: 'Quiz not found' };

    const attempts = await QuizAttempt.find({ quizId }).sort({ createdAt: -1 }).lean();

    const formattedAttempts = attempts.map((att: any) => ({
      ...att,
      _id: att._id.toString(),
      quizId: att.quizId.toString(),
    }));

    const totalAttempts = formattedAttempts.length;
    const activeAttempts = formattedAttempts.filter((a) => a.status === 'IN_PROGRESS').length;
    const submittedAttempts = formattedAttempts.filter((a) => a.status === 'SUBMITTED').length;

    const scores = formattedAttempts.filter((a) => a.status === 'SUBMITTED').map((a) => a.score);
    const avgScore = scores.length > 0 ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : '0';

    const payload = {
      quiz: { ...quiz, _id: quiz._id.toString() },
      totalAttempts,
      activeAttempts,
      submittedAttempts,
      avgScore: Number(avgScore),
      attempts: formattedAttempts,
    };

    return {
      success: true,
      data: JSON.parse(JSON.stringify(payload)),
    };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to fetch live data' };
  }
}

export async function getQuizAnalyticsAction(quizId: string) {
  try {
    const authCheck = await requireAdmin();
    if (!authCheck.authorized) {
      return { success: false, error: 'Unauthorized. Admin privileges required.' };
    }

    await connectDB();

    const quiz = await WorkshopQuiz.findById(quizId).populate('questionIds').lean();
    if (!quiz) return { success: false, error: 'Quiz not found' };

    const attempts = await QuizAttempt.find({ quizId, status: 'SUBMITTED' }).lean();

    const totalSubmitted = attempts.length;
    const totalMarks = quiz.totalMarks || 1;

    const histogram = [
      { label: '0-20%', count: 0 },
      { label: '21-40%', count: 0 },
      { label: '41-60%', count: 0 },
      { label: '61-80%', count: 0 },
      { label: '81-100%', count: 0 },
    ];

    attempts.forEach((att: any) => {
      const pct = (att.score / totalMarks) * 100;
      if (pct <= 20) histogram[0].count++;
      else if (pct <= 40) histogram[1].count++;
      else if (pct <= 60) histogram[2].count++;
      else if (pct <= 80) histogram[3].count++;
      else histogram[4].count++;
    });

    const questions: any[] = (quiz.questionIds as any[]) || [];
    const questionStats: Array<{
      id: string;
      stem: string;
      topic: string;
      totalAttempts: number;
      correctCount: number;
      accuracyPct: number;
      isLowDiscrimination: boolean;
    }> = [];

    const topicAccuracyMap: Record<string, { total: number; correct: number }> = {};

    for (const q of questions) {
      if (!q || !q._id) continue;
      const qId = q._id.toString();
      const topic = q.topic || 'General';

      const answers = await AttemptAnswer.find({ questionId: q._id }).lean();
      const correctOptionIds = (q.options || []).filter((o: any) => o.isCorrect).map((o: any) => o.id);

      let correctCount = 0;
      answers.forEach((ans: any) => {
        const isMatch =
          ans.selectedOptionIds.length === correctOptionIds.length &&
          ans.selectedOptionIds.every((id: string) => correctOptionIds.includes(id));
        if (isMatch) correctCount++;
      });

      const totalAns = answers.length;
      const accuracyPct = totalAns > 0 ? Math.round((correctCount / totalAns) * 100) : 0;
      const isLowDiscrimination = totalAns >= 3 && accuracyPct < 30;

      questionStats.push({
        id: qId,
        stem: q.stem,
        topic,
        totalAttempts: totalAns,
        correctCount,
        accuracyPct,
        isLowDiscrimination,
      });

      if (!topicAccuracyMap[topic]) {
        topicAccuracyMap[topic] = { total: 0, correct: 0 };
      }
      topicAccuracyMap[topic].total += totalAns;
      topicAccuracyMap[topic].correct += correctCount;
    }

    const topicMastery = Object.keys(topicAccuracyMap).map((topic) => ({
      topic,
      accuracyPct:
        topicAccuracyMap[topic].total > 0
          ? Math.round((topicAccuracyMap[topic].correct / topicAccuracyMap[topic].total) * 100)
          : 0,
    }));

    const payload = {
      totalSubmitted,
      histogram,
      questionStats,
      topicMastery,
    };

    return {
      success: true,
      data: JSON.parse(JSON.stringify(payload)),
    };
  } catch (error: any) {
    return { success: false, error: error.message || 'Analytics error' };
  }
}

export async function exportQuizCsvAction(quizId: string) {
  try {
    const authCheck = await requireAdmin();
    if (!authCheck.authorized) {
      return { success: false, error: 'Unauthorized. Admin privileges required.' };
    }

    await connectDB();

    const quiz = await WorkshopQuiz.findById(quizId).lean();
    if (!quiz) return { success: false, error: 'Quiz not found' };

    const attempts = await QuizAttempt.find({ quizId, status: 'SUBMITTED' })
      .sort({ score: -1, submittedAt: 1 })
      .lean();

    const rows = attempts.map((att: any, idx: number) => {
      const durationSeconds =
        att.submittedAt && att.startedAt
          ? Math.round((new Date(att.submittedAt).getTime() - new Date(att.startedAt).getTime()) / 1000)
          : 0;

      const accuracyPct = Math.round((att.score / (quiz.totalMarks || 1)) * 100);

      return {
        Rank: idx + 1,
        Name: `"${att.participant?.name || ''}"`,
        Email: `"${att.participant?.email || ''}"`,
        Institution: `"${att.participant?.institution || ''}"`,
        Score: att.score,
        TotalMarks: quiz.totalMarks,
        AccuracyPct: `${accuracyPct}%`,
        DurationSeconds: durationSeconds,
        SubmittedAt: att.submittedAt ? new Date(att.submittedAt).toISOString() : '',
      };
    });

    const headers = ['Rank', 'Name', 'Email', 'Institution', 'Score', 'TotalMarks', 'AccuracyPct', 'DurationSeconds', 'SubmittedAt'];
    const csvLines = [headers.join(',')];

    rows.forEach((r: any) => {
      csvLines.push([r.Rank, r.Name, r.Email, r.Institution, r.Score, r.TotalMarks, r.AccuracyPct, r.DurationSeconds, r.SubmittedAt].join(','));
    });

    return {
      success: true,
      csvContent: csvLines.join('\n'),
      filename: `quiz_export_${quiz.code}_${Date.now()}.csv`,
    };
  } catch (error: any) {
    return { success: false, error: error.message || 'Export error' };
  }
}
