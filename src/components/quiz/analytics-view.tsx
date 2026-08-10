'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MathRenderer } from './math-renderer';
import { getQuizAnalyticsAction, exportQuizCsvAction } from '@/actions/quiz-admin.action';
import { toast } from 'react-hot-toast';
import { Download, AlertTriangle, BarChart2, BookOpen, RefreshCw } from 'lucide-react';

interface AnalyticsViewProps {
  quizId: string;
}

export function AnalyticsView({ quizId }: AnalyticsViewProps) {
  const [analytics, setAnalytics] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  const fetchAnalytics = async () => {
    setIsLoading(true);
    try {
      const res = await getQuizAnalyticsAction(quizId);
      if (res.success && res.data) {
        setAnalytics(res.data);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [quizId]);

  const handleExportCsv = async () => {
    setIsExporting(true);
    try {
      const res = await exportQuizCsvAction(quizId);
      if (res.success && res.csvContent) {
        const blob = new Blob([res.csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', res.filename || 'quiz_results.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success('CSV Report exported successfully');
      } else {
        toast.error(res.error || 'Failed to export CSV');
      }
    } catch {
      toast.error('Export error');
    } finally {
      setIsExporting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-12 text-sm text-muted-foreground">
        <RefreshCw className="w-5 h-5 animate-spin mr-2" /> Computing Research Analytics...
      </div>
    );
  }

  const histogram = analytics?.histogram || [];
  const questionStats = analytics?.questionStats || [];
  const topicMastery = analytics?.topicMastery || [];
  const lowDiscriminationQuestions = questionStats.filter((q: any) => q.isLowDiscrimination);

  const maxCount = Math.max(...histogram.map((h: any) => h.count), 1);

  return (
    <div className="space-y-6">
      {/* Export Header */}
      <div className="flex items-center justify-between border-b border-border pb-4">
        <div>
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-primary" /> Research Mastery Analytics
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Aggregated scores across {analytics?.totalSubmitted || 0} submitted attempt(s)
          </p>
        </div>
        <Button
          onClick={handleExportCsv}
          disabled={isExporting || analytics?.totalSubmitted === 0}
          className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-xs active:scale-[0.98] transition-transform duration-150 shadow-lg shadow-primary/20"
        >
          <Download className="w-3.5 h-3.5 mr-1.5" /> {isExporting ? 'Exporting...' : 'Export Results CSV'}
        </Button>
      </div>

      {/* Histogram & Topic Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Score Distribution Histogram */}
        <Card className="bg-card/90 border-border p-5 space-y-4">
          <CardHeader className="p-0 border-b border-border pb-3">
            <CardTitle className="text-sm font-semibold text-foreground">Score Distribution Histogram</CardTitle>
            <CardDescription className="text-xs text-muted-foreground">Percentage score buckets (0% - 100%)</CardDescription>
          </CardHeader>
          <div className="space-y-3 pt-2">
            {histogram.map((item: any) => {
              const pctWidth = Math.round((item.count / maxCount) * 100);
              return (
                <div key={item.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="font-mono">{item.label}</span>
                    <span className="font-semibold text-foreground">{item.count} participant(s)</span>
                  </div>
                  <div className="h-3 w-full bg-muted/40 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${pctWidth}%` }}
                      className="h-full bg-primary rounded-full transition-all duration-300"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Topic Mastery */}
        <Card className="bg-card/90 border-border p-5 space-y-4">
          <CardHeader className="p-0 border-b border-border pb-3">
            <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-success" /> Topic Mastery Accuracy
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground">Aggregate accuracy % by question topic tags</CardDescription>
          </CardHeader>
          <div className="space-y-3 pt-2">
            {topicMastery.length === 0 ? (
              <div className="text-xs text-muted-foreground text-center py-6">No topic data recorded yet.</div>
            ) : (
              topicMastery.map((item: any) => (
                <div key={item.topic} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-foreground">{item.topic}</span>
                    <span className="font-mono font-bold text-success">{item.accuracyPct}%</span>
                  </div>
                  <div className="h-3 w-full bg-muted/40 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${item.accuracyPct}%` }}
                      className="h-full bg-success rounded-full transition-all duration-300"
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Discrimination Validation Warnings */}
      {lowDiscriminationQuestions.length > 0 && (
        <Card className="bg-warning/10 border border-warning/20 p-5 space-y-3">
          <div className="flex items-center gap-2 text-warning font-semibold text-sm">
            <AlertTriangle className="w-5 h-5" /> Question Discrimination Validation Warnings ({lowDiscriminationQuestions.length})
          </div>
          <p className="text-xs text-muted-foreground">
            The following question(s) recorded accuracy under 30%. Consider reviewing stem clarity or option wording:
          </p>
          <div className="space-y-2 pt-1">
            {lowDiscriminationQuestions.map((q: any) => (
              <div key={q.id} className="p-3 rounded-lg bg-background border border-warning/20 text-xs flex items-center justify-between">
                <div className="max-w-xl truncate text-foreground">
                  <MathRenderer content={q.stem} inline />
                </div>
                <Badge variant="outline" className="bg-warning/20 text-warning border-warning/30 text-[10px]">
                  {q.accuracyPct}% Accuracy
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
