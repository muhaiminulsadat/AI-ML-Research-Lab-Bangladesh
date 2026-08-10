'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { QuestionPickerModal } from '@/components/quiz/question-picker-modal';
import { createQuizAction } from '@/actions/quiz-admin.action';
import { toast } from 'react-hot-toast';
import { Sparkles, ArrowLeft, Plus, Settings2 } from 'lucide-react';

import { AdminGuard } from '@/components/quiz/admin-guard';

export default function CreateQuizPage() {
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [code, setCode] = useState('AIML26');
  const [durationMinutes, setDurationMinutes] = useState('15');
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<string[]>([]);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Settings
  const [shuffleQuestions, setShuffleQuestions] = useState(true);
  const [shuffleOptions, setShuffleOptions] = useState(true);
  const [requireEmail, setRequireEmail] = useState(true);
  const [requireInstitution, setRequireInstitution] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(true);
  const [releaseAnswersOnClose, setReleaseAnswersOnClose] = useState(true);
  const [enableNegativeMarking, setEnableNegativeMarking] = useState(true);
  const [multiSelectScoring, setMultiSelectScoring] = useState<'ALL_OR_NOTHING' | 'PARTIAL_CREDIT'>('PARTIAL_CREDIT');
  const [feedbackMode, setFeedbackMode] = useState<'IMMEDIATE_SCORE' | 'TOTAL_BLACKOUT'>('IMMEDIATE_SCORE');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Quiz title is required');
      return;
    }
    if (!code.trim()) {
      toast.error('Custom Quiz Code is required (e.g. AIML26)');
      return;
    }
    if (selectedQuestionIds.length === 0) {
      toast.error('Please attach at least 1 question from Question Bank');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await createQuizAction({
        title,
        description,
        code,
        durationMinutes: parseInt(durationMinutes) || 15,
        questionIds: selectedQuestionIds,
        settings: {
          shuffleQuestions,
          shuffleOptions,
          requireEmail,
          requireInstitution,
          showLeaderboard,
          releaseAnswersOnClose,
          enableNegativeMarking,
          multiSelectScoring,
          feedbackMode,
        },
      });

      if (res.success && res.data) {
        toast.success(`Workshop Quiz "${cleanCode(code)}" created!`);
        router.push('/admin/quizzes');
      } else {
        toast.error(res.error || 'Failed to create quiz');
      }
    } catch {
      toast.error('An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const cleanCode = (str: string) => str.trim().toUpperCase();

  return (
    <AdminGuard>
      <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-8 min-h-screen">
      <div className="flex items-center gap-4 border-b border-border pb-6">
        <Button
          variant="outline"
          size="icon"
          onClick={() => router.back()}
          className="bg-muted/30 border-border text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-primary" /> Create Workshop Quiz
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Configure workshop quiz properties, timing, scoring rules, and questions
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Core Configuration */}
        <Card className="bg-card/90 border-border">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-foreground">General Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider">Quiz Title</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Deep Learning & Transformer Foundations Assessment"
                  className="bg-muted/40 border-border text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider">6-Char Custom Code</Label>
                <Input
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="AIML26"
                  maxLength={10}
                  className="bg-muted/40 border-border font-mono text-sm font-semibold tracking-wider text-primary"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider">Description</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Overview of the workshop evaluation..."
                rows={2}
                className="bg-muted/40 border-border text-sm"
              />
            </div>

            <div className="w-48 space-y-1.5">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider">Duration (Minutes)</Label>
              <Input
                type="number"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                className="bg-muted/40 border-border text-sm font-mono"
              />
            </div>
          </CardContent>
        </Card>

        {/* Question Selector */}
        <Card className="bg-card/90 border-border">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-semibold text-foreground">Attached Questions</CardTitle>
              <CardDescription className="text-xs text-muted-foreground">
                {selectedQuestionIds.length} question(s) attached
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsPickerOpen(true)}
              className="bg-muted/30 border-border text-foreground text-xs active:scale-[0.98] transition-transform duration-150"
            >
              <Plus className="w-3.5 h-3.5 mr-1 text-primary" /> Manage Questions
            </Button>
          </CardHeader>
        </Card>

        {/* Advanced Settings */}
        <Card className="bg-card/90 border-border">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-foreground flex items-center gap-2">
              <Settings2 className="w-4 h-4 text-primary" /> Assessment Settings & Rules
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider">Multi-Select Scoring</Label>
                <Select value={multiSelectScoring} onValueChange={(v: any) => setMultiSelectScoring(v)}>
                  <SelectTrigger className="bg-muted/40 border-border text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-border text-popover-foreground">
                    <SelectItem value="PARTIAL_CREDIT">Partial Credit (Proportional)</SelectItem>
                    <SelectItem value="ALL_OR_NOTHING">All or Nothing (Strict)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider">Feedback Mode</Label>
                <Select value={feedbackMode} onValueChange={(v: any) => setFeedbackMode(v)}>
                  <SelectTrigger className="bg-muted/40 border-border text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-border text-popover-foreground">
                    <SelectItem value="IMMEDIATE_SCORE">Immediate Score Display</SelectItem>
                    <SelectItem value="TOTAL_BLACKOUT">Total Blackout (Deferred)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/20 border border-border">
                <span className="text-xs font-medium text-foreground">Enable Negative Marking</span>
                <Switch checked={enableNegativeMarking} onCheckedChange={setEnableNegativeMarking} />
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/20 border border-border">
                <span className="text-xs font-medium text-foreground">Shuffle Questions</span>
                <Switch checked={shuffleQuestions} onCheckedChange={setShuffleQuestions} />
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/20 border border-border">
                <span className="text-xs font-medium text-foreground">Shuffle Answer Options</span>
                <Switch checked={shuffleOptions} onCheckedChange={setShuffleOptions} />
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/20 border border-border">
                <span className="text-xs font-medium text-foreground">Require Institution Tag</span>
                <Switch checked={requireInstitution} onCheckedChange={setRequireInstitution} />
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/20 border border-border">
                <span className="text-xs font-medium text-foreground">Show Live Leaderboard</span>
                <Switch checked={showLeaderboard} onCheckedChange={setShowLeaderboard} />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-end gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            className="bg-muted/30 border-border text-muted-foreground active:scale-[0.98] transition-transform duration-150"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium shadow-lg shadow-primary/20 active:scale-[0.98] transition-transform duration-150"
          >
            {isSubmitting ? 'Creating...' : 'Save Workshop Quiz'}
          </Button>
        </div>
      </form>

      <QuestionPickerModal
        open={isPickerOpen}
        onOpenChange={setIsPickerOpen}
        selectedIds={selectedQuestionIds}
        onConfirm={setSelectedQuestionIds}
      />
      </div>
    </AdminGuard>
  );
}
