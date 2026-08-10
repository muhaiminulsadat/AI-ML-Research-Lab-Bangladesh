'use client';

import React from 'react';
import { useQuizAttemptStore } from '@/stores/quiz-attempt.store';

export function QuestionNavGrid() {
  const { questions, currentQuestionIndex, setCurrentIndex, answers } = useQuizAttemptStore();

  const answeredCount = Object.keys(answers).filter((k) => answers[k]?.selectedOptionIds?.length > 0).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-muted-foreground pb-2 border-b border-border">
        <span className="font-semibold uppercase tracking-wider text-foreground">Question Navigator</span>
        <span className="font-mono">{answeredCount} / {questions.length} Answered</span>
      </div>

      <div className="grid grid-cols-5 sm:grid-cols-5 gap-2 max-h-[220px] sm:max-h-[280px] overflow-y-auto custom-scrollbar p-1">
        {questions.map((q, idx) => {
          const ans = answers[q._id];
          const isAnswered = ans && ans.selectedOptionIds && ans.selectedOptionIds.length > 0;
          const isFlagged = ans && ans.isFlagged;
          const isCurrent = idx === currentQuestionIndex;

          let btnClass = 'bg-muted/30 border-border text-muted-foreground hover:bg-muted';

          if (isCurrent) {
            btnClass = 'bg-primary border-primary text-primary-foreground font-bold shadow-lg shadow-primary/30 ring-2 ring-primary/40';
          } else if (isFlagged) {
            btnClass = 'bg-warning/20 border-warning/40 text-warning font-semibold';
          } else if (isAnswered) {
            btnClass = 'bg-success/20 border-success/40 text-success font-semibold';
          }

          return (
            <button
              key={q._id}
              onClick={() => setCurrentIndex(idx)}
              className={`relative h-11 sm:h-10 rounded-xl border text-xs sm:text-xs font-medium flex items-center justify-center transition-all duration-150 active:scale-95 touch-manipulation ${btnClass}`}
            >
              <span>{idx + 1}</span>
              {isFlagged && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-warning shadow-sm" />
              )}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-border text-[10px] text-muted-foreground text-center">
        <div className="flex items-center justify-center gap-1 p-1 rounded bg-muted/20">
          <span className="w-2 h-2 rounded bg-success/40 border border-success/50" /> Answered
        </div>
        <div className="flex items-center justify-center gap-1 p-1 rounded bg-muted/20">
          <span className="w-2 h-2 rounded bg-warning/40 border border-warning/50" /> Flagged
        </div>
        <div className="flex items-center justify-center gap-1 p-1 rounded bg-muted/20">
          <span className="w-2 h-2 rounded bg-muted/40 border border-border" /> Muted
        </div>
      </div>
    </div>
  );
}
