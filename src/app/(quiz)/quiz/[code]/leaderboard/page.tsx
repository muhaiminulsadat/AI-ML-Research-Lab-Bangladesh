'use client';

import React, { useEffect, useState, use } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { getLeaderboardAction } from '@/actions/quiz-participant.action';
import { Trophy, Medal, Clock, RefreshCw } from 'lucide-react';

interface LeaderboardPageProps {
  params: Promise<{ code: string }>;
}

export default function LeaderboardPage({ params }: LeaderboardPageProps) {
  const { code } = use(params);

  const [leaderboardData, setLeaderboardData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchLeaderboard = async () => {
    try {
      const res = await getLeaderboardAction(code);
      if (res.success) {
        setLeaderboardData(res);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
    const interval = setInterval(fetchLeaderboard, 5000);
    return () => clearInterval(interval);
  }, [code]);

  if (isLoading && !leaderboardData) {
    return (
      <div className="flex items-center justify-center min-h-screen text-sm text-muted-foreground">
        <RefreshCw className="w-5 h-5 animate-spin mr-2" /> Fetching Live Leaderboard Standings...
      </div>
    );
  }

  const entries = leaderboardData?.leaderboard || [];

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-4xl mx-auto space-y-6">
      <div className="text-center space-y-2 border-b border-border pb-6">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-warning/10 border border-warning/30 flex items-center justify-center text-warning mb-2 shadow-xl shadow-warning/10">
          <Trophy className="w-7 h-7" />
        </div>
        <Badge variant="outline" className="font-mono bg-primary/10 text-primary border-primary/20 text-xs px-3 py-1">
          WORKSHOP CODE: {code.toUpperCase()}
        </Badge>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">
          {leaderboardData?.quizTitle || 'Workshop Quiz Leaderboard'}
        </h1>
        <p className="text-xs text-muted-foreground">
          Sorted by Score (Highest) → Duration (Fastest) → Submission Timestamp
        </p>
      </div>

      <Card className="bg-card/90 border-border shadow-2xl backdrop-blur-xl">
        <CardContent className="p-0">
          {entries.length === 0 ? (
            <div className="text-center py-12 text-xs text-muted-foreground">
              No submitted attempts recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-border">
              {entries.map((item: any) => {
                let rankBadge = <span className="font-mono font-bold text-muted-foreground">#{item.rank}</span>;

                if (item.rank === 1) {
                  rankBadge = (
                    <div className="p-1.5 rounded-lg bg-warning/20 text-warning border border-warning/40">
                      <Trophy className="w-4 h-4" />
                    </div>
                  );
                } else if (item.rank === 2) {
                  rankBadge = (
                    <div className="p-1.5 rounded-lg bg-muted/40 text-foreground border border-border">
                      <Medal className="w-4 h-4" />
                    </div>
                  );
                } else if (item.rank === 3) {
                  rankBadge = (
                    <div className="p-1.5 rounded-lg bg-warning/10 text-warning border border-warning/30">
                      <Medal className="w-4 h-4" />
                    </div>
                  );
                }

                return (
                  <div key={item.rank} className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-8 flex items-center justify-center">{rankBadge}</div>
                      <div>
                        <div className="text-sm font-semibold text-foreground">{item.name}</div>
                        <div className="text-xs text-muted-foreground">{item.institution}</div>
                      </div>
                    </div>

                    <div className="text-right space-y-0.5 font-mono">
                      <div className="text-base font-extrabold text-success">
                        {item.score} <span className="text-xs text-muted-foreground font-normal">/ {item.totalMarks} pts</span>
                      </div>
                      <div className="text-[10px] text-muted-foreground flex items-center justify-end gap-1">
                        <Clock className="w-3 h-3" /> {item.durationSeconds}s duration
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
