'use client';

import React, { useEffect, use } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { QRCodeModal } from '@/components/quiz/qr-code-modal';
import { AnalyticsView } from '@/components/quiz/analytics-view';
import { AdminGuard } from '@/components/quiz/admin-guard';
import {
  Radio,
  Users,
  CheckCircle2,
  Clock,
  QrCode,
  Play,
  Square,
  ArrowLeft,
  RefreshCw,
  BarChart3,
} from 'lucide-react';

import { Skeleton } from '@/components/ui/skeleton';
import { useQuizControlRoomStore } from '@/stores/quiz-control-room.store';

interface LiveControlRoomPageProps {
  params: Promise<{ id: string }>;
}

export default function LiveControlRoomPage({ params }: LiveControlRoomPageProps) {
  const { id } = use(params);

  const {
    liveData,
    isLoading,
    isRefreshing,
    isUpdatingState,
    activeTab,
    isQrOpen,
    setActiveTab,
    setIsQrOpen,
    fetchLiveData,
    updateQuizStateOptimistic,
    resetStore,
  } = useQuizControlRoomStore();

  useEffect(() => {
    fetchLiveData(id);
    const interval = setInterval(() => fetchLiveData(id), 3000);
    return () => {
      clearInterval(interval);
    };
  }, [id, fetchLiveData]);

  useEffect(() => {
    return () => {
      resetStore();
    };
  }, [resetStore]);

  const handleStateChange = (newState: 'DRAFT' | 'PUBLISHED' | 'OPEN' | 'CLOSED') => {
    updateQuizStateOptimistic(id, newState);
  };

  const quiz = liveData?.quiz;
  const attempts = liveData?.attempts || [];

  return (
    <AdminGuard>
      <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 min-h-screen">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-border pb-6">
        <div className="flex items-center gap-4">
          <Link href="/admin/quizzes">
            <Button
              variant="outline"
              size="icon"
              className="bg-muted/30 border-border text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
                <Radio className="w-6 h-6 text-success animate-pulse" /> Live Control Room
              </h1>
              <Badge variant="outline" className="font-mono bg-primary/10 text-primary border-primary/20 text-xs">
                CODE: {quiz?.code || <Skeleton className="h-3 w-12 inline-block rounded" />}
              </Badge>
            </div>
            {quiz?.title ? (
              <p className="text-xs text-muted-foreground mt-1">{quiz.title}</p>
            ) : (
              <Skeleton className="h-3.5 w-48 mt-1 rounded-md" />
            )}
          </div>
        </div>

        {/* Tab Selection & State Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="p-1 rounded-xl bg-muted/30 border border-border flex items-center gap-1">
            <Button
              size="sm"
              variant={activeTab === 'live' ? 'secondary' : 'ghost'}
              onClick={() => setActiveTab('live')}
              className="text-xs font-medium active:scale-95 transition-transform duration-150"
            >
              <Radio className="w-3.5 h-3.5 mr-1 text-success" /> Live Monitor
            </Button>
            <Button
              size="sm"
              variant={activeTab === 'analytics' ? 'secondary' : 'ghost'}
              onClick={() => setActiveTab('analytics')}
              className="text-xs font-medium active:scale-95 transition-transform duration-150"
            >
              <BarChart3 className="w-3.5 h-3.5 mr-1 text-primary" /> Analytics & CSV
            </Button>
          </div>

          <Button
            variant="outline"
            onClick={() => setIsQrOpen(true)}
            className="bg-muted/30 border-border text-foreground hover:bg-muted active:scale-[0.98] transition-transform duration-150"
          >
            <QrCode className="w-4 h-4 mr-1.5 text-primary" /> QR Code
          </Button>

          {isLoading && !quiz ? (
            <Skeleton className="h-9 w-32 rounded-md" />
          ) : (
            <>
              {quiz?.state === 'DRAFT' && (
                <Button
                  disabled={isUpdatingState}
                  onClick={() => handleStateChange('PUBLISHED')}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs"
                >
                  Publish Quiz
                </Button>
              )}

              {(quiz?.state === 'DRAFT' || quiz?.state === 'PUBLISHED' || quiz?.state === 'CLOSED') && (
                <Button
                  disabled={isUpdatingState}
                  onClick={() => handleStateChange('OPEN')}
                  className="bg-success hover:bg-success/90 text-success-foreground text-xs font-semibold shadow-lg shadow-success/20 active:scale-[0.98] transition-transform duration-150"
                >
                  <Play className="w-3.5 h-3.5 mr-1" /> Open Quiz Now
                </Button>
              )}

              {quiz?.state === 'OPEN' && (
                <Button
                  disabled={isUpdatingState}
                  onClick={() => handleStateChange('CLOSED')}
                  className="bg-destructive hover:bg-destructive/90 text-destructive-foreground text-xs font-semibold shadow-lg shadow-destructive/20 active:scale-[0.98] transition-transform duration-150"
                >
                  <Square className="w-3.5 h-3.5 mr-1" /> Close Assessment
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      {activeTab === 'analytics' ? (
        <AnalyticsView quizId={id} />
      ) : (
        <>
          {/* Metrics Row */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="bg-card/90 border-border">
              <CardContent className="pt-6 flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Active In-Progress</p>
                  {isLoading && !liveData ? (
                    <Skeleton className="h-8 w-14 mt-1 rounded-md" />
                  ) : (
                    <p className="text-2xl font-bold text-success mt-1">{liveData?.activeAttempts || 0}</p>
                  )}
                </div>
                <div className="p-3 rounded-xl bg-success/10 border border-success/20 text-success">
                  <Users className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card/90 border-border">
              <CardContent className="pt-6 flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Submissions</p>
                  {isLoading && !liveData ? (
                    <Skeleton className="h-8 w-14 mt-1 rounded-md" />
                  ) : (
                    <p className="text-2xl font-bold text-primary mt-1">{liveData?.submittedAttempts || 0}</p>
                  )}
                </div>
                <div className="p-3 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card/90 border-border">
              <CardContent className="pt-6 flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Total Participants</p>
                  {isLoading && !liveData ? (
                    <Skeleton className="h-8 w-14 mt-1 rounded-md" />
                  ) : (
                    <p className="text-2xl font-bold text-foreground mt-1">{liveData?.totalAttempts || 0}</p>
                  )}
                </div>
                <div className="p-3 rounded-xl bg-muted/40 border border-border text-muted-foreground">
                  <Clock className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card/90 border-border">
              <CardContent className="pt-6 flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Avg Score</p>
                  {isLoading && !liveData ? (
                    <Skeleton className="h-8 w-16 mt-1 rounded-md" />
                  ) : (
                    <p className="text-2xl font-bold text-warning mt-1">{liveData?.avgScore || 0} pts</p>
                  )}
                </div>
                <div className="p-3 rounded-xl bg-warning/10 border border-warning/20 text-warning">
                  <BarChart3 className="w-6 h-6" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Participant Live Status Table */}
          <Card className="bg-card/90 border-border">
            <CardHeader className="border-b border-border pb-4 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base font-semibold text-foreground">Live Participant Activity</CardTitle>
                <CardDescription className="text-xs text-muted-foreground">
                  Auto-refreshing every 3 seconds
                </CardDescription>
              </div>
              <span className="text-xs text-muted-foreground font-mono flex items-center gap-1.5">
                {isRefreshing ? (
                  <RefreshCw className="w-3 h-3 text-primary animate-spin" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-success animate-ping" />
                )}
                {isRefreshing ? 'Syncing...' : 'Live Syncing'}
              </span>
            </CardHeader>
            <CardContent className="pt-4">
              {isLoading && !liveData ? (
                <div className="space-y-3 py-2">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b border-border/40">
                      <div className="space-y-1">
                        <Skeleton className="h-4 w-36 rounded-md" />
                        <Skeleton className="h-3 w-44 rounded-md" />
                      </div>
                      <Skeleton className="h-4 w-28 rounded-md" />
                      <Skeleton className="h-4 w-20 rounded-md" />
                      <Skeleton className="h-6 w-20 rounded-full" />
                      <Skeleton className="h-4 w-12 rounded-md" />
                    </div>
                  ))}
                </div>
              ) : attempts.length === 0 ? (
                <div className="text-center py-8 text-xs text-muted-foreground">
                  No participants have joined yet. Share code <strong className="text-primary font-mono">{quiz?.code}</strong> or display QR Code.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-border text-muted-foreground">
                        <th className="py-2.5 px-3 uppercase tracking-wider">Participant</th>
                        <th className="py-2.5 px-3 uppercase tracking-wider">Institution</th>
                        <th className="py-2.5 px-3 uppercase tracking-wider">Started At</th>
                        <th className="py-2.5 px-3 uppercase tracking-wider">Status</th>
                        <th className="py-2.5 px-3 uppercase tracking-wider text-right">Score</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {attempts.map((att: any) => (
                        <tr key={att._id} className="hover:bg-muted/30">
                          <td className="py-3 px-3">
                            <div className="font-medium text-foreground">{att.participant?.name}</div>
                            <div className="text-[10px] text-muted-foreground font-mono">{att.participant?.email}</div>
                          </td>
                          <td className="py-3 px-3 text-muted-foreground">{att.participant?.institution || '—'}</td>
                          <td className="py-3 px-3 text-muted-foreground font-mono">
                            {new Date(att.startedAt).toLocaleTimeString()}
                          </td>
                          <td className="py-3 px-3">
                            {att.status === 'IN_PROGRESS' ? (
                              <Badge className="bg-success/10 text-success border-success/20 text-[10px]">
                                IN PROGRESS
                              </Badge>
                            ) : att.status === 'SUBMITTED' ? (
                              <Badge className="bg-primary/10 text-primary border-primary/20 text-[10px]">
                                SUBMITTED
                              </Badge>
                            ) : (
                              <Badge className="bg-destructive/10 text-destructive border-destructive/20 text-[10px]">
                                EXPIRED
                              </Badge>
                            )}
                          </td>
                          <td className="py-3 px-3 text-right font-mono font-bold text-foreground">
                            {att.status === 'SUBMITTED' ? `${att.score} pts` : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}

      <QRCodeModal open={isQrOpen} onOpenChange={setIsQrOpen} code={quiz?.code || ''} />
      </div>
    </AdminGuard>
  );
}
