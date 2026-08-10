'use client';

import React, { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { QuestionPickerModal } from '@/components/quiz/question-picker-modal';
import { getQuizByIdAction, updateQuizAction } from '@/actions/quiz-admin.action';
import { toast } from 'react-hot-toast';
import { Sparkles, ArrowLeft, Plus, Settings2, RefreshCw } from 'lucide-react';
import { AdminGuard } from '@/components/quiz/admin-guard';

interface EditQuizPageProps {
  params: Promise<{ id: string }>;
}

export default function EditQuizPage({ params }: EditQuizPageProps) {
  const { id } = use(params);
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [code, setCode] = useState('');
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
  const [multiSelectScoring, setMultiSelectScoring] = useState<'ALL_OR_NOTHING' | 'PARTIAL_CREDIT'>('PARTIAL_CREDIT');
  const [feedbackMode, setFeedbackMode] = useState<'IMMEDIATE_SCORE' | 'TOTAL_BLACKOUT'>('IMMEDIATE_SCORE');

  useEffect(() => {
    async function loadQuiz() {
      setIsLoading(true);
      try {
        const res = await getQuizByIdAction(id);
        if (res.success && res.data) {
          const q = res.data;
          setTitle(q.title);
          setDescription(q.description || '');
          setCode(q.code);
          setDurationMinutes(String(q.durationMinutes));
          setSelectedQuestionIds(q.questionIds.map((item: any) => item._id));

          if (q.settings) {
            setShuffleQuestions(q.settings.shuffleQuestions ?? true);
            setShuffleOptions(q.settings.shuffleOptions ?? true);
            setRequireEmail(q.settings.requireEmail ?? true);
            setRequireInstitution(q.settings.requireInstitution ?? false);
            setShowLeaderboard(q.settings.showLeaderboard ?? true);
            setReleaseAnswersOnClose(q.settings.releaseAnswersOnClose ?? true);
            setMultiSelectScoring(q.settings.multiSelectScoring || 'PARTIAL_CREDIT');
            setFeedbackMode(q.settings.feedbackMode || 'IMMEDIATE_SCORE');
          }
        } else {
          toast.error('Quiz not found');
        }
      } catch {
        toast.error('Failed to load quiz');
      } finally {
        setIsLoading(false);
      }
    }
    loadQuiz();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !code.trim()) {
      toast.error('Title and code are required');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await updateQuizAction(id, {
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
          multiSelectScoring,
          feedbackMode,
        },
      });

      if (res.success) {
        toast.success('Quiz updated successfully');
        router.push('/admin/quizzes');
      } else {
        toast.error(res.error || 'Update failed');
      }
    } catch {
      toast.error('An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen text-sm text-muted-foreground">
        <RefreshCw className="w-5 h-5 animate-spin mr-2" /> Loading Quiz Configuration...
      </div>
    );
  }

  return (
    <AdminGuard>
      <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-8 min-h-screen">
      <div className="flex items-center gap-4 border-b border-white/5 pb-6">
        <Button
          variant="outline"
          size="icon"
          onClick={() => router.back()}
          className="bg-white/[0.03] border-white/10 text-muted-foreground hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-primary" /> Edit Workshop Quiz
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Update quiz parameters, timing, and question bank attachments
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="bg-[#090A0F]/80 border-white/10">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-white">General Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider">Quiz Title</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="bg-white/[0.02] border-white/10 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider">6-Char Custom Code</Label>
                <Input
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  className="bg-white/[0.02] border-white/10 font-mono text-sm font-semibold tracking-wider text-primary"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider">Description</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="bg-white/[0.02] border-white/10 text-sm"
              />
            </div>

            <div className="w-48 space-y-1.5">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider">Duration (Minutes)</Label>
              <Input
                type="number"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                className="bg-white/[0.02] border-white/10 text-sm font-mono"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#090A0F]/80 border-white/10">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-semibold text-white">Attached Questions</CardTitle>
              <CardDescription className="text-xs text-muted-foreground">
                {selectedQuestionIds.length} question(s) attached
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsPickerOpen(true)}
              className="bg-white/[0.03] border-white/10 text-white text-xs"
            >
              <Plus className="w-3.5 h-3.5 mr-1 text-primary" /> Edit Questions
            </Button>
          </CardHeader>
        </Card>

        <div className="flex items-center justify-end gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            className="bg-white/[0.03] border-white/10 text-muted-foreground"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
          >
            {isSubmitting ? 'Saving...' : 'Save Changes'}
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
