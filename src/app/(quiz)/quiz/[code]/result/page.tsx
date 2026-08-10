'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { getAttemptResultAction } from '@/actions/quiz-participant.action';
import { Trophy, Clock, Award, ArrowRight, RefreshCw, Lock } from 'lucide-react';

interface QuizResultPageProps {
  params: Promise<{ code: string }>;
}

export default function QuizResultPage({ params }: QuizResultPageProps) {
  const { code } = use(params);

  const [resultData, setResultData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadResult() {
      setIsLoading(true);
      try {
        const res = await getAttemptResultAction('');
        if (res.success && res.data) {
          setResultData(res.data);
        }
      } finally {
        setIsLoading(false);
      }
    }
    loadResult();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen text-sm text-muted-foreground">
        <RefreshCw className="w-5 h-5 animate-spin mr-2" /> Calculating Assessment Scores & Ranking...
      </div>
    );
  }

  const attempt = resultData?.attempt;
  const quiz = resultData?.quiz;
  const totalMarks = quiz?.totalMarks || 10;
  const percentage = Math.round(((attempt?.score || 0) / (totalMarks || 1)) * 100);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 md:p-6 bg-grid-subtle">
      <Card className="max-w-xl w-full bg-card/90 border-border shadow-2xl backdrop-blur-xl">
        <CardHeader className="text-center border-b border-border pb-6">
          <div className="mx-auto w-16 h-16 rounded-full bg-success/10 border border-success/30 flex items-center justify-center text-success mb-3 shadow-lg shadow-success/10">
            <Trophy className="w-8 h-8" />
          </div>

          <Badge variant="outline" className="mx-auto font-mono bg-primary/10 text-primary border-primary/20 text-xs px-3 py-1 mb-2">
            CODE: {code.toUpperCase()}
          </Badge>

          <CardTitle className="text-2xl font-bold text-foreground tracking-tight">
            Assessment Submitted
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground mt-1">
            {quiz?.title}
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-6 space-y-6">
          {/* Score Circle Card */}
          <div className="p-6 rounded-2xl bg-muted/20 border border-border text-center space-y-2">
            <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Your Achieved Score</span>
            <div className="text-5xl font-extrabold font-mono text-success tracking-tight">
              {attempt?.score || 0} <span className="text-xl text-muted-foreground font-normal">/ {totalMarks} pts</span>
            </div>
            <div className="text-sm font-semibold text-foreground pt-1">
              Accuracy: <span className="text-primary">{percentage}%</span>
            </div>
          </div>

          {/* Metrics breakdown */}
          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="p-3.5 rounded-xl bg-muted/20 border border-border">
              <Award className="w-4 h-4 mx-auto text-warning mb-1" />
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Estimated Rank</span>
              <span className="text-base font-bold font-mono text-foreground">#{attempt?.rank || 1}</span>
            </div>
            <div className="p-3.5 rounded-xl bg-muted/20 border border-border">
              <Clock className="w-4 h-4 mx-auto text-primary mb-1" />
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Status</span>
              <span className="text-base font-bold text-success">COMPLETED</span>
            </div>
          </div>

          {quiz?.settings?.feedbackMode === 'TOTAL_BLACKOUT' && quiz?.state !== 'CLOSED' && (
            <div className="p-3 rounded-lg bg-warning/10 border border-warning/20 text-warning text-xs flex items-center gap-2">
              <Lock className="w-4 h-4" />
              <span>Feedback Mode: Detailed score keys & explanations will release when workshop ends.</span>
            </div>
          )}

          <div className="flex items-center gap-3 pt-2">
            <Link href={`/quiz/${code}/leaderboard`} className="w-full">
              <Button className="w-full py-5 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-lg shadow-primary/20 active:scale-[0.98] transition-transform duration-150 text-sm">
                View Workshop Leaderboard <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
