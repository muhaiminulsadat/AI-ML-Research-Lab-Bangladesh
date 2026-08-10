import { create } from 'zustand';
import { saveAnswerAction } from '@/actions/quiz-participant.action';

interface QuizAttemptState {
  attemptId: string | null;
  quizTitle: string;
  durationMinutes: number;
  expiresAt: string | null;
  questions: any[];
  currentQuestionIndex: number;
  answers: Record<string, { selectedOptionIds: string[]; isFlagged: boolean }>;
  isOffline: boolean;
  offlineQueue: Array<{
    attemptId: string;
    questionId: string;
    selectedOptionIds: string[];
    isFlagged: boolean;
    savedLocallyAt: string;
  }>;
  debounceTimer: any;

  initializeState: (data: {
    attemptId: string;
    quizTitle: string;
    durationMinutes: number;
    expiresAt: string;
    questions: any[];
    savedAnswers: Record<string, { selectedOptionIds: string[]; isFlagged: boolean }>;
  }) => void;

  setCurrentIndex: (index: number) => void;
  selectOption: (questionId: string, optionId: string, isMultiple: boolean) => void;
  toggleFlag: (questionId: string) => void;
  setOfflineStatus: (isOffline: boolean) => void;
  flushOfflineQueue: () => Promise<void>;
}

export const useQuizAttemptStore = create<QuizAttemptState>((set, get) => ({
  attemptId: null,
  quizTitle: '',
  durationMinutes: 15,
  expiresAt: null,
  questions: [],
  currentQuestionIndex: 0,
  answers: {},
  isOffline: false,
  offlineQueue: [],
  debounceTimer: null,

  initializeState: (data) => {
    set({
      attemptId: data.attemptId,
      quizTitle: data.quizTitle,
      durationMinutes: data.durationMinutes,
      expiresAt: data.expiresAt,
      questions: data.questions,
      answers: data.savedAnswers || {},
    });
  },

  setCurrentIndex: (index) => set({ currentQuestionIndex: index }),

  selectOption: (questionId, optionId, isMultiple) => {
    const { answers, attemptId, isOffline, offlineQueue, debounceTimer } = get();
    const current = answers[questionId] || { selectedOptionIds: [], isFlagged: false };

    let nextSelected: string[];
    if (isMultiple) {
      if (current.selectedOptionIds.includes(optionId)) {
        nextSelected = current.selectedOptionIds.filter((id) => id !== optionId);
      } else {
        nextSelected = [...current.selectedOptionIds, optionId];
      }
    } else {
      nextSelected = [optionId];
    }

    const updatedAnswers = {
      ...answers,
      [questionId]: {
        ...current,
        selectedOptionIds: nextSelected,
      },
    };

    set({ answers: updatedAnswers });

    if (!attemptId) return;

    // Debounced autosave (750ms)
    if (debounceTimer) clearTimeout(debounceTimer);

    const timer = setTimeout(async () => {
      if (typeof window !== 'undefined' && !navigator.onLine) {
        set({
          isOffline: true,
          offlineQueue: [
            ...get().offlineQueue,
            {
              attemptId,
              questionId,
              selectedOptionIds: nextSelected,
              isFlagged: current.isFlagged,
              savedLocallyAt: new Date().toISOString(),
            },
          ],
        });
        return;
      }

      try {
        await saveAnswerAction({
          attemptId,
          questionId,
          selectedOptionIds: nextSelected,
          isFlagged: current.isFlagged,
        });
      } catch {
        set({ isOffline: true });
      }
    }, 750);

    set({ debounceTimer: timer });
  },

  toggleFlag: (questionId) => {
    const { answers, attemptId } = get();
    const current = answers[questionId] || { selectedOptionIds: [], isFlagged: false };
    const updatedAnswers = {
      ...answers,
      [questionId]: {
        ...current,
        isFlagged: !current.isFlagged,
      },
    };
    set({ answers: updatedAnswers });

    if (attemptId) {
      saveAnswerAction({
        attemptId,
        questionId,
        selectedOptionIds: current.selectedOptionIds,
        isFlagged: !current.isFlagged,
      });
    }
  },

  setOfflineStatus: (isOffline) => set({ isOffline }),

  flushOfflineQueue: async () => {
    const { offlineQueue } = get();
    if (offlineQueue.length === 0) return;

    for (const item of offlineQueue) {
      await saveAnswerAction({
        attemptId: item.attemptId,
        questionId: item.questionId,
        selectedOptionIds: item.selectedOptionIds,
        isFlagged: item.isFlagged,
        savedLocallyAt: new Date(item.savedLocallyAt),
      });
    }

    set({ offlineQueue: [], isOffline: false });
  },
}));
