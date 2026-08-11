import { create } from 'zustand';
import { getLiveControlRoomDataAction, updateQuizStateAction, getQuizAnalyticsAction } from '@/actions/quiz-admin.action';
import { toast } from 'react-hot-toast';

interface LiveData {
  quiz: {
    _id: string;
    title: string;
    code: string;
    state: 'DRAFT' | 'PUBLISHED' | 'OPEN' | 'CLOSED';
    durationMinutes: number;
  };
  attempts: any[];
  totalAttempts: number;
  activeAttempts: number;
  submittedAttempts: number;
  avgScore: number;
}

interface QuizControlRoomState {
  liveData: LiveData | null;
  analyticsData: any | null;
  isLoading: boolean;
  isRefreshing: boolean;
  isAnalyticsLoading: boolean;
  isUpdatingState: boolean;
  activeTab: 'live' | 'analytics';
  isQrOpen: boolean;
  lastFetchedAt: number | null;
  lastAnalyticsFetchedAt: number | null;

  setActiveTab: (tab: 'live' | 'analytics') => void;
  setIsQrOpen: (open: boolean) => void;
  fetchLiveData: (quizId: string, options?: { force?: boolean }) => Promise<void>;
  fetchAnalyticsData: (quizId: string, options?: { force?: boolean }) => Promise<void>;
  updateQuizStateOptimistic: (quizId: string, newState: 'DRAFT' | 'PUBLISHED' | 'OPEN' | 'CLOSED') => Promise<void>;
  resetStore: () => void;
}

const STALE_TIME_MS = 5000;

export const useQuizControlRoomStore = create<QuizControlRoomState>((set, get) => ({
  liveData: null,
  analyticsData: null,
  isLoading: true,
  isRefreshing: false,
  isAnalyticsLoading: true,
  isUpdatingState: false,
  activeTab: 'live',
  isQrOpen: false,
  lastFetchedAt: null,
  lastAnalyticsFetchedAt: null,

  setActiveTab: (activeTab) => set({ activeTab }),
  setIsQrOpen: (isQrOpen) => set({ isQrOpen }),

  fetchLiveData: async (quizId: string, options = {}) => {
    const { lastFetchedAt, liveData } = get();
    const now = Date.now();

    if (!options.force && lastFetchedAt && now - lastFetchedAt < 1500) {
      return;
    }

    if (liveData) {
      set({ isRefreshing: true });
    } else {
      set({ isLoading: true });
    }

    try {
      const res = await getLiveControlRoomDataAction(quizId);
      if (res.success && res.data) {
        set((state) => ({
          liveData: {
            ...res.data,
            quiz: {
              ...res.data.quiz,
              state: state.isUpdatingState ? state.liveData?.quiz.state : res.data.quiz.state,
            },
          },
          lastFetchedAt: Date.now(),
        }));
      }
    } catch {
      // quiet poll error
    } finally {
      set({ isLoading: false, isRefreshing: false });
    }
  },

  fetchAnalyticsData: async (quizId: string, options = {}) => {
    const { lastAnalyticsFetchedAt, analyticsData } = get();
    const now = Date.now();

    if (!options.force && analyticsData && lastAnalyticsFetchedAt && now - lastAnalyticsFetchedAt < STALE_TIME_MS) {
      return;
    }

    if (!analyticsData) {
      set({ isAnalyticsLoading: true });
    }

    try {
      const res = await getQuizAnalyticsAction(quizId);
      if (res.success && res.data) {
        set({
          analyticsData: res.data,
          lastAnalyticsFetchedAt: Date.now(),
        });
      }
    } catch {
      // quiet analytics error
    } finally {
      set({ isAnalyticsLoading: false });
    }
  },

  updateQuizStateOptimistic: async (quizId: string, newState: 'DRAFT' | 'PUBLISHED' | 'OPEN' | 'CLOSED') => {
    const currentLiveData = get().liveData;
    if (!currentLiveData) return;

    const previousState = currentLiveData.quiz.state;

    set({
      isUpdatingState: true,
      liveData: {
        ...currentLiveData,
        quiz: {
          ...currentLiveData.quiz,
          state: newState,
        },
      },
    });

    toast.success(`Quiz state transitioned to ${newState}`);

    try {
      const res = await updateQuizStateAction(quizId, newState);
      if (!res.success) {
        set({
          liveData: {
            ...currentLiveData,
            quiz: {
              ...currentLiveData.quiz,
              state: previousState,
            },
          },
        });
        toast.error(res.error || 'Failed to update quiz state');
      } else {
        await get().fetchLiveData(quizId, { force: true });
        await get().fetchAnalyticsData(quizId, { force: true });
      }
    } catch {
      set({
        liveData: {
          ...currentLiveData,
          quiz: {
            ...currentLiveData.quiz,
            state: previousState,
          },
        },
      });
      toast.error('Unexpected error updating state');
    } finally {
      set({ isUpdatingState: false });
    }
  },

  resetStore: () =>
    set({
      liveData: null,
      analyticsData: null,
      isLoading: true,
      isRefreshing: false,
      isAnalyticsLoading: true,
      isUpdatingState: false,
      activeTab: 'live',
      isQrOpen: false,
      lastFetchedAt: null,
      lastAnalyticsFetchedAt: null,
    }),
}));
