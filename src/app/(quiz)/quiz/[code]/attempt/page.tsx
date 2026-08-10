'use client';

import React, { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { MathRenderer } from '@/components/quiz/math-renderer';
import { QuestionNavGrid } from '@/components/quiz/question-nav-grid';
import { AttemptTimer } from '@/components/quiz/attempt-timer';
import { useQuizAttemptStore } from '@/stores/quiz-attempt.store';
import { getAttemptStateAction, submitQuizAction } from '@/actions/quiz-participant.action';
import { toast } from 'react-hot-toast';
import {
  ChevronLeft,
  ChevronRight,
  Bookmark,
  Send,
  RefreshCw,
  WifiOff,
  Grid,
  X,
} from 'lucide-react';

interface QuizAttemptPageProps {
  params: Promise<{ code: string }>;
}

export default function QuizAttemptPage({ params }: QuizAttemptPageProps) {
  const { code } = use(params);
  const router = useRouter();

  const {
    attemptId,
    quizTitle,
    expiresAt,
    questions,
    currentQuestionIndex,
    setCurrentIndex,
    answers,
    selectOption,
    toggleFlag,
    initializeState,
    isOffline,
    setOfflineStatus,
    flushOfflineQueue,
  } = useQuizAttemptStore();

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isMobileGridOpen, setIsMobileGridOpen] = useState(false);

  useEffect(() => {
    async function loadAttempt() {
      setIsLoading(true);
      try {
        const res = await getAttemptStateAction('');
        if (res.success && res.data) {
          initializeState({
            attemptId: res.data.attempt._id,
            quizTitle: res.data.quiz.title,
            durationMinutes: res.data.quiz.durationMinutes,
            expiresAt: new Date(res.data.attempt.expiresAt).toISOString(),
            questions: res.data.questions,
            savedAnswers: res.data.savedAnswers,
          });
        } else {
          toast.error('Session expired or attempt not found');
          router.push(`/quiz/${code}`);
        }
      } catch {
        toast.error('Failed to load assessment environment');
      } finally {
        setIsLoading(false);
      }
    }

    loadAttempt();

    const handleOnline = () => {
      setOfflineStatus(false);
      flushOfflineQueue();
      toast.success('Connection restored! Synced local offline answers.');
    };

    const handleOffline = () => {
      setOfflineStatus(true);
      toast('Offline mode activated. Answers buffering locally.', { icon: '⚠️' });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [code]);

  const handleAutoSubmit = async () => {
    if (isSubmitting || !attemptId) return;
    setIsSubmitting(true);
    toast('Time expired! Submitting assessment automatically...', { icon: '⏳' });
    try {
      await submitQuizAction(attemptId);
      router.push(`/quiz/${code}/result`);
    } catch {
      router.push(`/quiz/${code}/result`);
    }
  };

  const handleManualSubmit = async () => {
    if (!attemptId) return;
    if (!confirm('Are you sure you want to submit your quiz assessment now?')) return;

    setIsSubmitting(true);
    try {
      const res = await submitQuizAction(attemptId);
      if (res.success) {
        toast.success('Quiz submitted successfully!');
        router.push(`/quiz/${code}/result`);
      } else {
        toast.error(res.error || 'Submission failed');
        setIsSubmitting(false);
      }
    } catch {
      toast.error('Unexpected error during submission');
      setIsSubmitting(false);
    }
  };

  if (isLoading || questions.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen text-sm text-muted-foreground p-4 text-center">
        <RefreshCw className="w-5 h-5 animate-spin mr-2" /> Initializing Mobile Assessment Engine...
      </div>
    );
  }

  const currentQ = questions[currentQuestionIndex];
  const currentAns = answers[currentQ._id] || { selectedOptionIds: [], isFlagged: false };
  const isMultiple = currentQ.type === 'MULTIPLE_CHOICE';

  return (
    <div className="min-h-screen flex flex-col justify-between p-3 sm:p-6 max-w-7xl mx-auto space-y-4 sm:space-y-6 pb-20 sm:pb-6">
      {/* Offline Status Banner */}
      {isOffline && (
        <div className="p-3 rounded-xl bg-warning/20 border border-warning/30 text-warning text-xs flex items-center justify-between animate-pulse">
          <div className="flex items-center gap-2">
            <WifiOff className="w-4 h-4 shrink-0" />
            <span><strong>Offline Mode:</strong> Answers buffering locally. Will auto-sync on reconnect.</span>
          </div>
        </div>
      )}

      {/* Responsive Top Header */}
      <header className="p-3.5 sm:p-4 rounded-2xl bg-card/90 border border-border backdrop-blur-xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-2xl">
        <div className="flex items-center justify-between sm:justify-start gap-2.5">
          <div className="flex items-center gap-2 truncate">
            <Badge variant="outline" className="font-mono bg-primary/10 text-primary border-primary/20 text-[11px] px-2 py-0.5 shrink-0">
              {code.toUpperCase()}
            </Badge>
            <h1 className="text-xs sm:text-sm font-semibold text-foreground truncate max-w-[200px] sm:max-w-md">{quizTitle}</h1>
          </div>
          {expiresAt && (
            <div className="sm:hidden">
              <AttemptTimer expiresAt={expiresAt} onExpire={handleAutoSubmit} />
            </div>
          )}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-border">
          <div className="hidden sm:block">
            {expiresAt && <AttemptTimer expiresAt={expiresAt} onExpire={handleAutoSubmit} />}
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsMobileGridOpen(!isMobileGridOpen)}
            className="lg:hidden text-xs bg-muted/30 border-border text-foreground py-1.5 px-3 h-8"
          >
            <Grid className="w-3.5 h-3.5 mr-1.5 text-primary" /> Grid ({currentQuestionIndex + 1}/{questions.length})
          </Button>

          <Button
            onClick={handleManualSubmit}
            disabled={isSubmitting}
            className="bg-success hover:bg-success/90 text-success-foreground font-semibold text-xs py-1.5 px-3 sm:px-4 h-8 shadow-lg shadow-success/20 active:scale-95 transition-transform duration-150 ml-auto sm:ml-0"
          >
            <Send className="w-3.5 h-3.5 mr-1.5" /> {isSubmitting ? 'Submitting...' : 'Submit Quiz'}
          </Button>
        </div>
      </header>

      {/* Main Split Body */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6 flex-1">
        {/* Question Canvas */}
        <Card className="lg:col-span-3 bg-card/90 border-border p-4 sm:p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            {/* Question Stem Header */}
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="bg-muted/50 text-muted-foreground border-border text-[11px]">
                  Q{currentQuestionIndex + 1} of {questions.length}
                </Badge>
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-[11px]">
                  {currentQ.topic}
                </Badge>
                <span className="text-[11px] font-mono text-muted-foreground">+{currentQ.defaultMarks} pts</span>
              </div>

              <Button
                size="sm"
                variant="outline"
                onClick={() => toggleFlag(currentQ._id)}
                className={`text-xs h-8 px-2.5 active:scale-95 transition-transform duration-150 ${
                  currentAns.isFlagged
                    ? 'bg-warning/20 border-warning/40 text-warning'
                    : 'bg-muted/30 border-border text-muted-foreground'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5 mr-1" /> {currentAns.isFlagged ? 'Flagged' : 'Flag'}
              </Button>
            </div>

            {/* Stem Text */}
            <div className="text-sm sm:text-base md:text-lg font-medium text-foreground leading-relaxed">
              <MathRenderer content={currentQ.stem} />
            </div>

            {/* Touch-Optimized Choice Options */}
            <div className="space-y-3 pt-1">
              {currentQ.options?.map((opt: any) => {
                const isSelected = currentAns.selectedOptionIds.includes(opt.id);

                return (
                  <div
                    key={opt.id}
                    onClick={() => selectOption(currentQ._id, opt.id, isMultiple)}
                    className={`p-3.5 sm:p-4 rounded-xl border min-h-[52px] transition-all duration-150 cursor-pointer flex items-center gap-3 active:scale-[0.98] touch-manipulation select-none ${
                      isSelected
                        ? 'bg-primary/15 border-primary/50 text-foreground shadow-lg shadow-primary/10'
                        : 'bg-muted/20 border-border hover:border-foreground/20 text-muted-foreground'
                    }`}
                  >
                    <div
                      className={`w-6 h-6 sm:w-5 sm:h-5 rounded flex items-center justify-center border text-xs font-semibold shrink-0 ${
                        isMultiple ? 'rounded-md' : 'rounded-full'
                      } ${isSelected ? 'bg-primary border-primary text-primary-foreground' : 'border-border'}`}
                    >
                      {isSelected ? '✓' : ''}
                    </div>
                    <div className="text-xs sm:text-sm font-medium text-foreground flex-1 leading-normal">
                      <MathRenderer content={opt.text} inline />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Desktop Next / Prev Controls */}
          <div className="hidden sm:flex items-center justify-between border-t border-border pt-4">
            <Button
              variant="outline"
              disabled={currentQuestionIndex === 0}
              onClick={() => setCurrentIndex(currentQuestionIndex - 1)}
              className="bg-muted/30 border-border text-foreground text-xs active:scale-95 transition-transform duration-150"
            >
              <ChevronLeft className="w-4 h-4 mr-1" /> Previous Question
            </Button>

            <Button
              disabled={currentQuestionIndex === questions.length - 1}
              onClick={() => setCurrentIndex(currentQuestionIndex + 1)}
              className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-medium active:scale-95 transition-transform duration-150"
            >
              Next Question <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </Card>

        {/* Desktop Sidebar Question Navigator */}
        <Card className="hidden lg:block bg-card/90 border-border p-5">
          <QuestionNavGrid />
        </Card>
      </div>

      {/* Fixed Sticky Bottom Navigation Bar for Mobile Devices */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 p-3 bg-card/95 border-t border-border backdrop-blur-xl flex items-center justify-between gap-2 shadow-2xl">
        <Button
          size="sm"
          variant="outline"
          disabled={currentQuestionIndex === 0}
          onClick={() => setCurrentIndex(currentQuestionIndex - 1)}
          className="flex-1 bg-muted/40 border-border text-foreground text-xs h-10 active:scale-95 touch-manipulation"
        >
          <ChevronLeft className="w-4 h-4 mr-1" /> Prev
        </Button>

        <Button
          size="sm"
          variant="outline"
          onClick={() => setIsMobileGridOpen(true)}
          className="bg-muted/40 border-border text-primary font-mono text-xs h-10 px-3 active:scale-95 touch-manipulation"
        >
          {currentQuestionIndex + 1}/{questions.length}
        </Button>

        <Button
          size="sm"
          disabled={currentQuestionIndex === questions.length - 1}
          onClick={() => setCurrentIndex(currentQuestionIndex + 1)}
          className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold h-10 active:scale-95 touch-manipulation"
        >
          Next <ChevronRight className="w-4 h-4 ml-1" />
        </Button>
      </div>

      {/* Mobile Question Grid Modal Sheet */}
      {isMobileGridOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-end justify-center p-0 sm:p-4">
          <div className="w-full bg-popover border-t border-border rounded-t-2xl sm:rounded-2xl p-5 space-y-4 max-h-[80vh] overflow-y-auto custom-scrollbar animate-in slide-in-from-bottom duration-200">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <span className="text-sm font-semibold text-foreground">Question Navigator</span>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => setIsMobileGridOpen(false)}
                className="h-8 w-8 text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            <div onClick={() => setIsMobileGridOpen(false)}>
              <QuestionNavGrid />
            </div>
            <Button
              onClick={() => setIsMobileGridOpen(false)}
              className="w-full py-2.5 bg-primary text-primary-foreground text-xs font-medium"
            >
              Resume Assessment
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
