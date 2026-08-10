'use client';

import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

interface AttemptTimerProps {
  expiresAt: string;
  onExpire: () => void;
}

export function AttemptTimer({ expiresAt, onExpire }: AttemptTimerProps) {
  const [timeLeft, setTimeLeft] = useState<number>(0);

  useEffect(() => {
    if (!expiresAt) return;

    const targetTime = new Date(expiresAt).getTime();

    const calculate = () => {
      const diff = Math.max(0, Math.floor((targetTime - Date.now()) / 1000));
      setTimeLeft(diff);

      if (diff <= 0) {
        onExpire();
      }
    };

    calculate();
    const interval = setInterval(calculate, 1000);
    return () => clearInterval(interval);
  }, [expiresAt, onExpire]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const isWarning = timeLeft > 0 && timeLeft < 120; // under 2 minutes

  return (
    <div
      className={`px-3 py-1.5 rounded-lg border font-mono font-bold text-xs flex items-center gap-2 transition-all duration-200 ${
        isWarning
          ? 'bg-destructive/20 border-destructive/40 text-destructive animate-pulse'
          : 'bg-muted/30 border-border text-foreground'
      }`}
    >
      <Clock className={`w-3.5 h-3.5 ${isWarning ? 'text-destructive' : 'text-primary'}`} />
      <span>
        {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
      </span>
    </div>
  );
}
