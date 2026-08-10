'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { getAdminQuizzesAction } from '@/actions/quiz-admin.action';
import { toast } from 'react-hot-toast';
import { Plus, Radio, Edit3, HelpCircle, Sparkles, Clock, FileCheck, ExternalLink } from 'lucide-react';
import { AdminGuard } from '@/components/quiz/admin-guard';
import { QuizCardsSkeleton } from '@/components/quiz/skeletons';

export default function AdminQuizzesDashboardPage() {
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchQuizzes = async () => {
    setIsLoading(true);
    try {
      const res = await getAdminQuizzesAction();
      if (res.success && res.data) {
        setQuizzes(res.data);
      }
    } catch {
      toast.error('Failed to load quizzes');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const getStateBadge = (state: string) => {
    switch (state) {
      case 'OPEN':
        return <Badge className="bg-success/10 text-success border-success/20">LIVE OPEN</Badge>;
      case 'PUBLISHED':
        return <Badge className="bg-primary/10 text-primary border-primary/20">PUBLISHED</Badge>;
      case 'CLOSED':
        return <Badge className="bg-destructive/10 text-destructive border-destructive/20">CLOSED</Badge>;
      case 'ARCHIVED':
        return <Badge className="bg-muted/50 text-muted-foreground border-border">ARCHIVED</Badge>;
      default:
        return <Badge className="bg-warning/10 text-warning border-warning/20">DRAFT</Badge>;
    }
  };

  return (
    <AdminGuard>
      <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-8 min-h-screen">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-border pb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
              <Sparkles className="w-7 h-7 text-primary" /> Workshop Quiz Dashboard
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Manage high-concurrency workshop assessments, question banks, and live control rooms
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/admin/quizzes/questions">
              <Button
                variant="outline"
                className="bg-muted/30 border-border text-foreground hover:bg-muted active:scale-[0.98] transition-transform duration-150"
              >
                <HelpCircle className="w-4 h-4 mr-2 text-primary" /> Question Bank
              </Button>
            </Link>
            <Link href="/admin/quizzes/new">
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium shadow-lg shadow-primary/20 active:scale-[0.98] transition-transform duration-150">
                <Plus className="w-4 h-4 mr-2" /> Create Quiz
              </Button>
            </Link>
          </div>
        </div>

        {/* Quizzes List */}
        <Suspense fallback={<QuizCardsSkeleton />}>
          {isLoading ? (
            <QuizCardsSkeleton />
          ) : quizzes.length === 0 ? (
            <div className="p-12 text-center border border-dashed border-border rounded-xl bg-muted/20">
              <Sparkles className="w-10 h-10 mx-auto text-muted-foreground mb-3 opacity-50" />
              <h3 className="text-base font-semibold text-foreground">No Quizzes Created Yet</h3>
              <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                Create your first workshop quiz with custom 6-character code (e.g., AIML26).
              </p>
              <Link href="/admin/quizzes/new" className="inline-block mt-4">
                <Button size="sm" className="bg-primary text-primary-foreground">
                  <Plus className="w-4 h-4 mr-1" /> Create Workshop Quiz
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {quizzes.map((quiz) => (
                <Card
                  key={quiz._id}
                  className="bg-card/90 border border-border hover:border-foreground/20 transition-all duration-200 shadow-xl flex flex-col justify-between"
                >
                  <CardHeader className="border-b border-border pb-4">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <Badge variant="outline" className="font-mono bg-primary/10 text-primary border-primary/20 text-xs px-2.5 py-0.5">
                        CODE: {quiz.code}
                      </Badge>
                      {getStateBadge(quiz.state)}
                    </div>
                    <CardTitle className="text-base font-semibold text-foreground truncate">{quiz.title}</CardTitle>
                    <CardDescription className="text-xs text-muted-foreground line-clamp-2">
                      {quiz.description || 'No description provided.'}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-4 space-y-4">
                    <div className="grid grid-cols-3 gap-2 text-center text-xs">
                      <div className="p-2 rounded-lg bg-muted/30 border border-border">
                        <Clock className="w-3.5 h-3.5 mx-auto text-muted-foreground mb-1" />
                        <span className="font-semibold text-foreground">{quiz.durationMinutes} m</span>
                      </div>
                      <div className="p-2 rounded-lg bg-muted/30 border border-border">
                        <FileCheck className="w-3.5 h-3.5 mx-auto text-muted-foreground mb-1" />
                        <span className="font-semibold text-foreground">{quiz.questionCount} Qs</span>
                      </div>
                      <div className="p-2 rounded-lg bg-muted/30 border border-border">
                        <Sparkles className="w-3.5 h-3.5 mx-auto text-muted-foreground mb-1" />
                        <span className="font-semibold text-foreground">{quiz.totalMarks} Marks</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-border">
                      <Link href={`/admin/quizzes/${quiz._id}/live`} className="flex-1">
                        <Button
                          size="sm"
                          className="w-full bg-success/10 hover:bg-success/20 text-success border border-success/20 text-xs font-medium active:scale-[0.98] transition-transform duration-150"
                        >
                          <Radio className="w-3.5 h-3.5 mr-1.5 animate-pulse" /> Live Room
                        </Button>
                      </Link>
                      <Link href={`/admin/quizzes/${quiz._id}/edit`}>
                        <Button
                          size="sm"
                          variant="outline"
                          className="bg-muted/30 border-border text-foreground hover:bg-muted text-xs active:scale-[0.98] transition-transform duration-150"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </Button>
                      </Link>
                      <Link href={`/quiz/${quiz.code}`} target="_blank">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-muted-foreground hover:text-foreground text-xs"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </Suspense>
      </div>
    </AdminGuard>
  );
}
