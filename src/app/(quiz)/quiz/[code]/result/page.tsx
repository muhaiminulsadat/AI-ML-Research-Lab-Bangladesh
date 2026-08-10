'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { MathRenderer } from '@/components/quiz/math-renderer';
import { getAttemptResultAction } from '@/actions/quiz-participant.action';
import { Trophy, Clock, Award, ArrowRight, RefreshCw, Lock, ShieldAlert, CheckCircle2, XCircle, HelpCircle } from 'lucide-react';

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
        const res = await getAttemptResultAction('', code);
        if (res.success && res.data) {
          setResultData(res.data);
        }
      } finally {
        setIsLoading(false);
      }
    }
    loadResult();
  }, [code]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen text-sm text-muted-foreground">
        <RefreshCw className="w-5 h-5 animate-spin mr-2" /> Calculating Assessment Scores & Ranking...
      </div>
    );
  }

  const attempt = resultData?.attempt;
  const quiz = resultData?.quiz;
  const questionBreakdown = resultData?.questionBreakdown || [];
  const totalMarks = quiz?.totalMarks || 10;
  const score = attempt?.score || 0;
  const negativeDeductions = attempt?.negativeDeductions || 0;
  const percentage = Math.round((score / (totalMarks || 1)) * 100);

  return (
    <div className="min-h-screen py-8 px-4 md:px-6 bg-grid-subtle flex flex-col items-center justify-center">
      <Card className="max-w-2xl w-full bg-card/90 border-border shadow-2xl backdrop-blur-xl">
        <CardHeader className="text-center border-b border-border pb-6">
          <div className="mx-auto w-16 h-16 rounded-full bg-success/10 border border-success/30 flex items-center justify-center text-success mb-3 shadow-lg shadow-success/10">
            <Trophy className="w-8 h-8" />
          </div>

          <Badge variant="outline" className="mx-auto font-mono bg-primary/10 text-primary border-primary/20 text-xs px-3 py-1 mb-2">
            CODE: {code.toUpperCase()}
          </Badge>

          <CardTitle className="text-2xl font-extrabold text-foreground tracking-tight">
            Assessment Submitted
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground mt-1">
            {quiz?.title || 'Workshop Evaluation'}
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-6 space-y-6">
          {/* Main Score Banner */}
          <div className="p-6 rounded-2xl bg-muted/20 border border-border text-center space-y-2 relative overflow-hidden">
            <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Total Score Achieved</span>
            <div className="text-5xl font-extrabold font-mono text-success tracking-tight">
              {score} <span className="text-xl text-muted-foreground font-normal">/ {totalMarks} pts</span>
            </div>
            <div className="text-sm font-semibold text-foreground pt-1 flex items-center justify-center gap-2">
              <span>Accuracy: <strong className="text-primary">{percentage}%</strong></span>
            </div>
          </div>

          {/* Detailed Metric Cards Grid */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3.5 rounded-xl bg-muted/20 border border-border">
              <Award className="w-4 h-4 mx-auto text-warning mb-1" />
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider block font-semibold">Rank</span>
              <span className="text-lg font-extrabold font-mono text-foreground">#{attempt?.rank || 1}</span>
            </div>

            <div className="p-3.5 rounded-xl bg-destructive/10 border border-destructive/20">
              <ShieldAlert className="w-4 h-4 mx-auto text-destructive mb-1" />
              <span className="text-[10px] text-destructive/80 uppercase tracking-wider block font-semibold">Negative Penalty</span>
              <span className="text-lg font-extrabold font-mono text-destructive">
                {negativeDeductions > 0 ? `-${negativeDeductions}` : '0.0'} pts
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-muted/20 border border-border">
              <Clock className="w-4 h-4 mx-auto text-primary mb-1" />
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider block font-semibold">Status</span>
              <span className="text-xs font-bold text-success mt-1 block">COMPLETED</span>
            </div>
          </div>

          {quiz?.settings?.feedbackMode === 'TOTAL_BLACKOUT' && quiz?.state !== 'CLOSED' ? (
            <div className="p-4 rounded-xl bg-warning/10 border border-warning/20 text-warning text-xs flex items-center gap-2.5">
              <Lock className="w-4 h-4 shrink-0" />
              <span>Feedback Mode: Detailed question breakdown and solution keys will be unlocked when workshop closes.</span>
            </div>
          ) : (
            /* Per-Question Score & Penalty Breakdown */
            questionBreakdown.length > 0 && (
              <div className="space-y-3 pt-2 border-t border-border/60">
                <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-primary" /> Question Score & Penalty Breakdown
                </h3>
                <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                  {questionBreakdown.map((item: any, idx: number) => (
                    <div
                      key={item._id || idx}
                      className="p-3 rounded-xl border border-border/80 bg-muted/10 flex items-start justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-foreground">Q{idx + 1}.</span>
                          <Badge variant="outline" className="text-[10px] py-0 px-1.5 font-mono">
                            {item.type}
                          </Badge>
                        </div>
                        <div className="text-muted-foreground line-clamp-2">
                          <MathRenderer content={item.stem} />
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                        {item.earnedMarks > 0 ? (
                          <Badge className="bg-success/10 text-success border-success/20 font-mono">
                            +{item.earnedMarks} pts
                          </Badge>
                        ) : item.deductedPenalty > 0 ? (
                          <Badge className="bg-destructive/10 text-destructive border-destructive/20 font-mono font-bold">
                            -{item.deductedPenalty} penalty
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-muted-foreground font-mono">
                            0 pts
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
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
