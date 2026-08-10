'use server';

import connectDB from '@/lib/db';
import { WorkshopQuiz } from '@/models/quiz/WorkshopQuiz';
import { QuizAttempt } from '@/models/quiz/QuizAttempt';
import { QuestionBank } from '@/models/quiz/QuestionBank';
import { AttemptAnswer } from '@/models/quiz/AttemptAnswer';
import { cookies } from 'next/headers';

export interface ParticipantInput {
  name: string;
  email: string;
  institution?: string;
}

function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export async function startAttemptAction(code: string, participant: ParticipantInput) {
  try {
    await connectDB();
    const cleanCode = code.trim().toUpperCase();

    const quiz = await WorkshopQuiz.findOne({ code: cleanCode }).lean();
    if (!quiz) {
      return { success: false, error: `Workshop quiz code "${cleanCode}" not found.` };
    }

    if (quiz.state !== 'OPEN') {
      return { success: false, error: `Quiz is currently ${quiz.state}. Entry is only permitted when OPEN.` };
    }

    const cleanEmail = participant.email.trim().toLowerCase();

    // Check for existing attempt (resume session)
    const existingAttempt = await QuizAttempt.findOne({
      quizId: quiz._id,
      'participant.email': cleanEmail,
      status: 'IN_PROGRESS',
    }).lean();

    if (existingAttempt) {
      const cookieStore = await cookies();
      cookieStore.set('quiz_attempt_id', existingAttempt._id.toString(), {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 86400,
      });

      return {
        success: true,
        resumed: true,
        attemptId: existingAttempt._id.toString(),
      };
    }

    // Create new attempt snapshot
    let questionIds = (quiz.questionIds as any[]).map((q) => q.toString());
    if (quiz.settings?.shuffleQuestions) {
      questionIds = shuffleArray(questionIds);
    }

    // Fetch questions to snapshot option order
    const questions = await QuestionBank.find({ _id: { $in: questionIds } }).lean();
    const optionOrderMap: Record<string, string[]> = {};

    questions.forEach((q: any) => {
      let optionIds = q.options.map((opt: any) => opt.id);
      if (quiz.settings?.shuffleOptions) {
        optionIds = shuffleArray(optionIds);
      }
      optionOrderMap[q._id.toString()] = optionIds;
    });

    const now = new Date();
    const expiresAt = new Date(now.getTime() + (quiz.durationMinutes || 15) * 60 * 1000);
    const sessionId = `sess_${Math.random().toString(36).substring(2, 9)}_${Date.now()}`;

    const newAttempt = await QuizAttempt.create({
      quizId: quiz._id,
      participant: {
        name: participant.name.trim(),
        email: cleanEmail,
        institution: participant.institution?.trim() || '',
        sessionId,
      },
      startedAt: now,
      expiresAt,
      status: 'IN_PROGRESS',
      questionOrder: questionIds,
      optionOrder: optionOrderMap,
      score: 0,
    });

    const cookieStore = await cookies();
    cookieStore.set('quiz_attempt_id', newAttempt._id.toString(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 86400,
    });

    return {
      success: true,
      resumed: false,
      attemptId: newAttempt._id.toString(),
    };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to start attempt' };
  }
}

export async function getAttemptStateAction(attemptId?: string) {
  try {
    await connectDB();

    let targetAttemptId = attemptId;
    if (!targetAttemptId) {
      const cookieStore = await cookies();
      targetAttemptId = cookieStore.get('quiz_attempt_id')?.value;
    }

    if (!targetAttemptId) {
      return { success: false, error: 'Session expired or attempt not found' };
    }

    const attempt = await QuizAttempt.findById(targetAttemptId).lean();
    if (!attempt) return { success: false, error: 'Attempt not found' };

    const quiz = await WorkshopQuiz.findById(attempt.quizId).lean();
    if (!quiz) return { success: false, error: 'Quiz not found' };

    // Fetch questions in randomized order
    const questions = await QuestionBank.find({ _id: { $in: attempt.questionOrder } }).lean();
    const questionMap = new Map(questions.map((q: any) => [q._id.toString(), q]));

    const sanitizedQuestions = attempt.questionOrder
      .map((qId: any) => {
        const q: any = questionMap.get(qId.toString());
        if (!q) return null;

        const optOrder = attempt.optionOrder?.[q._id.toString()] || q.options.map((o: any) => o.id);
        const optionMap = new Map(q.options.map((o: any) => [o.id, o]));

        const sanitizedOptions = optOrder.map((optId: string) => {
          const opt: any = optionMap.get(optId);
          return {
            id: opt?.id || optId,
            text: opt?.text || '',
          };
        });

        return {
          _id: q._id.toString(),
          stem: q.stem,
          type: q.type,
          options: sanitizedOptions,
          topic: q.topic,
          difficulty: q.difficulty,
          defaultMarks: q.defaultMarks,
          negativePenalty: q.negativePenalty,
          imageUrl: q.imageUrl,
        };
      })
      .filter(Boolean);

    // Fetch existing saved answers
    const answers = await AttemptAnswer.find({ attemptId: targetAttemptId }).lean();
    const answerMap: Record<string, { selectedOptionIds: string[]; isFlagged: boolean }> = {};

    answers.forEach((ans: any) => {
      answerMap[ans.questionId.toString()] = {
        selectedOptionIds: ans.selectedOptionIds || [],
        isFlagged: Boolean(ans.isFlagged),
      };
    });

    const resultPayload = {
      attempt: {
        _id: attempt._id.toString(),
        quizId: attempt.quizId.toString(),
        participant: attempt.participant,
        startedAt: attempt.startedAt,
        expiresAt: attempt.expiresAt,
        status: attempt.status,
      },
      quiz: {
        title: quiz.title,
        code: quiz.code,
        durationMinutes: quiz.durationMinutes,
        totalMarks: quiz.totalMarks,
        settings: quiz.settings,
      },
      questions: sanitizedQuestions,
      savedAnswers: answerMap,
    };

    return {
      success: true,
      data: JSON.parse(JSON.stringify(resultPayload)),
    };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to fetch attempt state' };
  }
}

export async function saveAnswerAction(payload: {
  attemptId: string;
  questionId: string;
  selectedOptionIds: string[];
  isFlagged?: boolean;
  savedLocallyAt?: Date;
}) {
  try {
    await connectDB();

    const attempt = await QuizAttempt.findById(payload.attemptId).lean();
    if (!attempt) return { success: false, error: 'Attempt not found' };
    if (attempt.status !== 'IN_PROGRESS') {
      return { success: false, error: 'Attempt is no longer in progress' };
    }

    const answer = await AttemptAnswer.findOneAndUpdate(
      { attemptId: payload.attemptId, questionId: payload.questionId },
      {
        selectedOptionIds: payload.selectedOptionIds,
        isFlagged: Boolean(payload.isFlagged),
        savedLocallyAt: payload.savedLocallyAt || new Date(),
      },
      { upsert: true, new: true }
    ).lean();

    const answerPayload = {
      _id: answer._id.toString(),
      questionId: answer.questionId.toString(),
      selectedOptionIds: answer.selectedOptionIds,
      isFlagged: answer.isFlagged,
    };

    return {
      success: true,
      data: JSON.parse(JSON.stringify(answerPayload)),
    };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to save answer' };
  }
}

export async function submitQuizAction(attemptId?: string) {
  try {
    await connectDB();

    let targetAttemptId = attemptId;
    if (!targetAttemptId) {
      const cookieStore = await cookies();
      targetAttemptId = cookieStore.get('quiz_attempt_id')?.value;
    }

    if (!targetAttemptId) return { success: false, error: 'Attempt ID missing' };

    const attempt = await QuizAttempt.findById(targetAttemptId);
    if (!attempt) return { success: false, error: 'Attempt not found' };
    if (attempt.status === 'SUBMITTED') {
      return { success: true, score: attempt.score, status: 'SUBMITTED' };
    }

    const quiz = await WorkshopQuiz.findById(attempt.quizId).lean();
    if (!quiz) return { success: false, error: 'Quiz not found' };

    const questions = await QuestionBank.find({ _id: { $in: attempt.questionOrder } }).lean();
    const answers = await AttemptAnswer.find({ attemptId: targetAttemptId }).lean();
    const answerMap = new Map(answers.map((a: any) => [a.questionId.toString(), a]));

    let totalScore = 0;
    let totalNegativeDeductions = 0;

    for (const q of questions) {
      const qId = q._id.toString();
      const ans: any = answerMap.get(qId);
      const selectedIds = ans ? ans.selectedOptionIds || [] : [];

      if (selectedIds.length === 0) continue;

      const correctOptionIds = q.options.filter((o: any) => o.isCorrect).map((o: any) => o.id);

      const isNegativeEnabled = quiz.settings?.enableNegativeMarking !== false;

      if (q.type === 'SINGLE_CHOICE' || q.type === 'TRUE_FALSE') {
        const isCorrect = selectedIds.length === 1 && correctOptionIds.includes(selectedIds[0]);
        if (isCorrect) {
          totalScore += q.defaultMarks || 2.0;
        } else if (isNegativeEnabled && q.negativePenalty && q.negativePenalty > 0) {
          totalScore -= q.negativePenalty;
          totalNegativeDeductions += q.negativePenalty;
        }
      } else if (q.type === 'MULTIPLE_CHOICE') {
        const isExactMatch =
          selectedIds.length === correctOptionIds.length &&
          selectedIds.every((id: string) => correctOptionIds.includes(id));

        if (quiz.settings?.multiSelectScoring === 'ALL_OR_NOTHING') {
          if (isExactMatch) {
            totalScore += q.defaultMarks || 2.0;
          } else if (isNegativeEnabled && q.negativePenalty && q.negativePenalty > 0) {
            totalScore -= q.negativePenalty;
            totalNegativeDeductions += q.negativePenalty;
          }
        } else {
          // PARTIAL_CREDIT
          const correctSelected = selectedIds.filter((id: string) => correctOptionIds.includes(id)).length;
          const wrongSelected = selectedIds.length - correctSelected;

          if (correctOptionIds.length > 0) {
            const markPerCorrect = (q.defaultMarks || 2.0) / correctOptionIds.length;
            const penaltyPerWrong = isNegativeEnabled && q.negativePenalty && q.negativePenalty > 0 ? q.negativePenalty : 0;
            if (wrongSelected > 0 && penaltyPerWrong > 0) {
              totalNegativeDeductions += wrongSelected * penaltyPerWrong;
            }
            const partialMark = Math.max(0, correctSelected * markPerCorrect - wrongSelected * penaltyPerWrong);
            totalScore += partialMark;
          }
        }
      }
    }

    const finalScore = Math.max(0, Number(totalScore.toFixed(2)));
    const finalNegativeDeductions = Number(totalNegativeDeductions.toFixed(2));
    const now = new Date();

    attempt.status = 'SUBMITTED';
    attempt.submittedAt = now;
    attempt.score = finalScore;
    attempt.negativeDeductions = finalNegativeDeductions;
    await attempt.save();

    return {
      success: true,
      score: finalScore,
      status: 'SUBMITTED',
    };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to submit quiz' };
  }
}

export async function getAttemptResultAction(attemptId?: string, quizCode?: string) {
  try {
    await connectDB();

    let targetAttemptId = attemptId;
    const cookieStore = await cookies();
    if (!targetAttemptId) {
      targetAttemptId = cookieStore.get('quiz_attempt_id')?.value;
    }

    let attempt: any = null;
    if (targetAttemptId) {
      attempt = await QuizAttempt.findById(targetAttemptId).lean();
    }

    if (!attempt && quizCode) {
      const quizDoc = await WorkshopQuiz.findOne({ code: quizCode.trim().toUpperCase() }).lean();
      if (quizDoc) {
        attempt = await QuizAttempt.findOne({ quizId: quizDoc._id, status: 'SUBMITTED' })
          .sort({ submittedAt: -1 })
          .lean();
      }
    }

    if (!attempt) return { success: false, error: 'Quiz attempt not found' };

    const quiz = await WorkshopQuiz.findById(attempt.quizId).populate('questionIds').lean();
    if (!quiz) return { success: false, error: 'Quiz not found' };

    const higherScoresCount = await QuizAttempt.countDocuments({
      quizId: attempt.quizId,
      status: 'SUBMITTED',
      score: { $gt: attempt.score },
    });

    const rank = higherScoresCount + 1;

    // Detailed per-question score breakdown calculation
    const questions = await QuestionBank.find({ _id: { $in: attempt.questionOrder } }).lean();
    const answers = await AttemptAnswer.find({ attemptId: attempt._id.toString() }).lean();
    const answerMap = new Map(answers.map((a: any) => [a.questionId.toString(), a]));
    const isNegativeEnabled = quiz.settings?.enableNegativeMarking !== false;

    const questionBreakdown = questions.map((q: any) => {
      const qId = q._id.toString();
      const ans: any = answerMap.get(qId);
      const selectedIds = ans ? ans.selectedOptionIds || [] : [];
      const correctOptionIds = q.options.filter((o: any) => o.isCorrect).map((o: any) => o.id);

      let earnedMarks = 0;
      let deductedPenalty = 0;
      let isCorrect = false;

      if (selectedIds.length > 0) {
        if (q.type === 'SINGLE_CHOICE' || q.type === 'TRUE_FALSE') {
          isCorrect = selectedIds.length === 1 && correctOptionIds.includes(selectedIds[0]);
          if (isCorrect) {
            earnedMarks = q.defaultMarks || 2.0;
          } else if (isNegativeEnabled && q.negativePenalty && q.negativePenalty > 0) {
            deductedPenalty = q.negativePenalty;
          }
        } else if (q.type === 'MULTIPLE_CHOICE') {
          const isExactMatch =
            selectedIds.length === correctOptionIds.length &&
            selectedIds.every((id: string) => correctOptionIds.includes(id));
          isCorrect = isExactMatch;

          if (quiz.settings?.multiSelectScoring === 'ALL_OR_NOTHING') {
            if (isExactMatch) {
              earnedMarks = q.defaultMarks || 2.0;
            } else if (isNegativeEnabled && q.negativePenalty && q.negativePenalty > 0) {
              deductedPenalty = q.negativePenalty;
            }
          } else {
            // PARTIAL CREDIT
            const correctSelected = selectedIds.filter((id: string) => correctOptionIds.includes(id)).length;
            const wrongSelected = selectedIds.length - correctSelected;

            if (correctOptionIds.length > 0) {
              const markPerCorrect = (q.defaultMarks || 2.0) / correctOptionIds.length;
              const penaltyPerWrong = isNegativeEnabled && q.negativePenalty && q.negativePenalty > 0 ? q.negativePenalty : 0;
              if (wrongSelected > 0 && penaltyPerWrong > 0) {
                deductedPenalty = wrongSelected * penaltyPerWrong;
              }
              earnedMarks = Math.max(0, correctSelected * markPerCorrect - wrongSelected * penaltyPerWrong);
            }
          }
        }
      }

      return {
        _id: qId,
        stem: q.stem,
        type: q.type,
        defaultMarks: q.defaultMarks || 2.0,
        negativePenalty: q.negativePenalty || 0,
        selectedOptionIds: selectedIds,
        earnedMarks: Number(earnedMarks.toFixed(2)),
        deductedPenalty: Number(deductedPenalty.toFixed(2)),
        isCorrect,
        isAnswered: selectedIds.length > 0,
        options: q.options,
        explanation: q.explanation,
      };
    });

    const payload = {
      attempt: { ...attempt, _id: attempt._id.toString(), rank },
      quiz: { ...quiz, _id: quiz._id.toString() },
      questionBreakdown,
    };

    return {
      success: true,
      data: JSON.parse(JSON.stringify(payload)),
    };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to fetch result' };
  }
}

export async function getLeaderboardAction(code: string) {
  try {
    await connectDB();
    const cleanCode = code.trim().toUpperCase();

    const quiz = await WorkshopQuiz.findOne({ code: cleanCode }).lean();
    if (!quiz) return { success: false, error: 'Quiz not found' };

    const attempts = await QuizAttempt.find({
      quizId: quiz._id,
      status: 'SUBMITTED',
    })
      .sort({ score: -1, submittedAt: 1 })
      .limit(100)
      .lean();

    const leaderboard = attempts.map((att: any, idx: number) => ({
      rank: idx + 1,
      name: att.participant?.name || 'Anonymous',
      institution: att.participant?.institution || 'Lab Participant',
      score: att.score,
      totalMarks: quiz.totalMarks,
      durationSeconds: att.submittedAt && att.startedAt ? Math.round((new Date(att.submittedAt).getTime() - new Date(att.startedAt).getTime()) / 1000) : 0,
    }));

    return {
      success: true,
      quizTitle: quiz.title,
      quizCode: quiz.code,
      leaderboard: JSON.parse(JSON.stringify(leaderboard)),
    };
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to fetch leaderboard' };
  }
}
