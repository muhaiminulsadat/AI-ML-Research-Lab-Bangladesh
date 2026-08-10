'use client';

import React, { useState, useEffect, Suspense, useMemo } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { MathRenderer } from '@/components/quiz/math-renderer';
import { MathPreviewCard } from '@/components/quiz/math-preview-card';
import { QuestionFormModal } from '@/components/quiz/question-form-modal';
import { BulkImportModal } from '@/components/quiz/bulk-import-modal';
import { getQuestionsAction, deleteQuestionAction } from '@/actions/quiz-question.action';
import { toast } from 'react-hot-toast';
import {
  Plus,
  Upload,
  Search,
  Trash2,
  HelpCircle,
  Sparkles,
  Filter,
  Edit3,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  X,
  Layers,
  Award,
  Info,
  Check
} from 'lucide-react';
import { AdminGuard } from '@/components/quiz/admin-guard';
import { QuestionsListSkeleton } from '@/components/quiz/skeletons';

export default function QuestionsManagementPage() {
  const [questions, setQuestions] = useState<any[]>([]);
  const [topics, setTopics] = useState<string[]>([]);
  const [selectedTopic, setSelectedTopic] = useState('ALL');
  const [selectedDifficulty, setSelectedDifficulty] = useState('ALL');
  const [selectedType, setSelectedType] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<any | null>(null);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [showDemoHarness, setShowDemoHarness] = useState(false);
  const [expandedExplanations, setExpandedExplanations] = useState<Record<string, boolean>>({});

  const fetchQuestions = async () => {
    setIsLoading(true);
    try {
      const res = await getQuestionsAction({
        topic: selectedTopic,
        difficulty: selectedDifficulty,
        search: searchQuery,
      });

      if (res.success && res.data) {
        setQuestions(res.data);
        if (res.topics) setTopics(res.topics);
      }
    } catch {
      toast.error('Failed to load question bank');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, [selectedTopic, selectedDifficulty, selectedType]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this question from the bank?')) return;
    const res = await deleteQuestionAction(id);
    if (res.success) {
      toast.success('Question removed from Question Bank');
      fetchQuestions();
    } else {
      toast.error('Failed to delete question');
    }
  };

  const toggleExplanation = (id: string) => {
    setExpandedExplanations((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Client side filtering & stats calculations
  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (selectedType !== 'ALL' && q.type !== selectedType) return false;
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        const matchesStem = q.stem?.toLowerCase().includes(query);
        const matchesTopic = q.topic?.toLowerCase().includes(query);
        return matchesStem || matchesTopic;
      }
      return true;
    });
  }, [questions, selectedType, searchQuery]);

  const stats = useMemo(() => {
    const total = questions.length;
    const singleChoice = questions.filter((q) => q.type === 'SINGLE_CHOICE').length;
    const multiChoice = questions.filter((q) => q.type === 'MULTIPLE_CHOICE').length;
    const topicsCount = new Set(questions.map((q) => q.topic)).size;

    return { total, singleChoice, multiChoice, topicsCount };
  }, [questions]);

  const hasActiveFilters = selectedTopic !== 'ALL' || selectedDifficulty !== 'ALL' || selectedType !== 'ALL' || searchQuery.trim() !== '';

  const clearFilters = () => {
    setSelectedTopic('ALL');
    setSelectedDifficulty('ALL');
    setSelectedType('ALL');
    setSearchQuery('');
  };

  return (
    <AdminGuard>
      <div className="p-4 sm:p-6 md:p-8 max-w-5xl mx-auto space-y-6 sm:space-y-8 min-h-screen">
        {/* Breadcrumb Navigation */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-muted-foreground font-medium">
          <Link href="/admin" className="hover:text-foreground transition-colors">Admin Dashboard</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link href="/admin/quizzes" className="hover:text-foreground transition-colors">Quizzes</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-foreground font-semibold">Question Bank</span>
        </div>

        {/* Page Header Banner */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-border pb-5 sm:pb-6">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-2.5 sm:gap-3">
              <div className="p-2 rounded-xl bg-primary/10 border border-primary/20 text-primary shrink-0">
                <HelpCircle className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <span>Question Bank Manager</span>
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl">
              Centralized repository of domain-specific LaTeX questions, KaTeX formulas, and options.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 w-full sm:w-auto shrink-0">
            <Button
              variant="outline"
              onClick={() => setIsImportOpen(true)}
              className="bg-muted/20 border-border hover:bg-muted text-foreground active:scale-[0.98] transition-all duration-150 text-xs h-10 px-4 w-full sm:w-auto justify-center"
            >
              <Upload className="w-4 h-4 mr-2 text-primary" /> Bulk Import JSON/CSV
            </Button>

            <Button
              onClick={() => {
                setEditingQuestion(null);
                setIsFormOpen(true);
              }}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-lg shadow-primary/20 active:scale-[0.98] transition-all duration-150 text-xs h-10 px-4 w-full sm:w-auto justify-center"
            >
              <Plus className="w-4 h-4 mr-2" /> Create Question
            </Button>
          </div>
        </div>

        {/* Overview Metric Stats Bar */}
        <div className="grid grid-cols-2 lg:grid-cols-4 rounded-xl border border-border/70 bg-card/80 divide-y lg:divide-y-0 divide-x-0 lg:divide-x divide-border/60 shadow-sm overflow-hidden">
          <div className="p-4 flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-primary/10 text-primary border border-primary/20 shrink-0">
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-[11px] font-semibold text-muted-foreground uppercase tracking-wider truncate">Total Questions</p>
              <p className="text-lg sm:text-xl font-extrabold text-foreground mt-0.5">{stats.total}</p>
            </div>
          </div>

          <div className="p-4 flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-success/10 text-success border border-success/20 shrink-0">
              <Layers className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-[11px] font-semibold text-muted-foreground uppercase tracking-wider truncate">Topics</p>
              <p className="text-lg sm:text-xl font-extrabold text-foreground mt-0.5">{stats.topicsCount}</p>
            </div>
          </div>

          <div className="p-4 flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 shrink-0">
              <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-[11px] font-semibold text-muted-foreground uppercase tracking-wider truncate">Single Choice</p>
              <p className="text-lg sm:text-xl font-extrabold text-foreground mt-0.5">{stats.singleChoice}</p>
            </div>
          </div>

          <div className="p-4 flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-warning/10 text-warning border border-warning/20 shrink-0">
              <Award className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-[11px] font-semibold text-muted-foreground uppercase tracking-wider truncate">Multi-Choice</p>
              <p className="text-lg sm:text-xl font-extrabold text-foreground mt-0.5">{stats.multiChoice}</p>
            </div>
          </div>
        </div>

        {/* Formula Verification Toggle Banner */}
        {!showDemoHarness ? (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 p-3.5 rounded-xl border border-border/60 bg-muted/10 text-xs">
            <span className="text-muted-foreground flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary shrink-0" /> Want to test KaTeX math formulas live before creating?
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowDemoHarness(true)}
              className="text-xs font-semibold text-primary hover:text-primary/80 h-7 p-0 sm:px-2"
            >
              Open KaTeX Tester Harness
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
              <span className="font-semibold uppercase tracking-wider text-primary flex items-center gap-1.5 truncate">
                <Sparkles className="w-3.5 h-3.5 shrink-0" /> KaTeX Engine Harness
              </span>
              <button
                onClick={() => setShowDemoHarness(false)}
                className="text-muted-foreground hover:text-foreground transition-colors text-xs font-medium shrink-0"
              >
                Hide Harness
              </button>
            </div>
            <MathPreviewCard />
          </div>
        )}

        {/* Filter & Search Bar */}
        <div className="p-3.5 sm:p-4 rounded-xl bg-card/90 border border-border shadow-md space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
            {/* Search Input */}
            <div className="relative sm:col-span-2">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search formulas or topics..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-8 bg-muted/30 border-border text-xs sm:text-sm focus-visible:ring-1 focus-visible:ring-primary h-10"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Topic Filter */}
            <div>
              <Select value={selectedTopic} onValueChange={setSelectedTopic}>
                <SelectTrigger className="bg-muted/30 border-border text-xs sm:text-sm h-10">
                  <div className="flex items-center gap-2 truncate">
                    <Filter className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                    <SelectValue placeholder="All Topics" />
                  </div>
                </SelectTrigger>
                <SelectContent className="bg-popover border-border text-popover-foreground">
                  <SelectItem value="ALL">All Topics</SelectItem>
                  {topics.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Difficulty Filter */}
            <div>
              <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
                <SelectTrigger className="bg-muted/30 border-border text-xs sm:text-sm h-10">
                  <SelectValue placeholder="All Difficulty" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border text-popover-foreground">
                  <SelectItem value="ALL">All Difficulty</SelectItem>
                  <SelectItem value="EASY">Easy</SelectItem>
                  <SelectItem value="MEDIUM">Medium</SelectItem>
                  <SelectItem value="HARD">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Type Filter Pills & Results Count */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-border/40 text-xs">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
              <span className="text-muted-foreground mr-1 font-medium shrink-0">Type:</span>
              {['ALL', 'SINGLE_CHOICE', 'MULTIPLE_CHOICE'].map((type) => (
                <button
                  key={type}
                  onClick={() => setSelectedType(type)}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold shrink-0 transition-all duration-150 ${
                    selectedType === type
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'bg-muted/30 border border-border text-muted-foreground hover:text-foreground hover:bg-muted'
                  }`}
                >
                  {type === 'ALL' ? 'All Types' : type.replace('_', ' ')}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3 text-muted-foreground">
              <span className="text-[11px] sm:text-xs">
                Showing <strong>{filteredQuestions.length}</strong> of {questions.length} questions
              </span>
              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="h-6 px-2 text-[11px] text-primary hover:text-primary/80"
                >
                  Clear Filters
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Question Cards List */}
        <Suspense fallback={<QuestionsListSkeleton />}>
          {isLoading ? (
            <QuestionsListSkeleton />
          ) : filteredQuestions.length === 0 ? (
            <Card className="p-8 sm:p-12 text-center border border-dashed border-border/80 rounded-xl bg-card/50">
              <HelpCircle className="w-10 h-10 sm:w-12 sm:h-12 mx-auto text-muted-foreground/40 mb-3" />
              <h3 className="text-sm sm:text-base font-bold text-foreground">No Matching Questions Found</h3>
              <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
                {hasActiveFilters
                  ? 'Try clearing active filters or search terms.'
                  : 'Create your first LaTeX question manually or bulk import from JSON/CSV file.'}
              </p>
              {hasActiveFilters ? (
                <Button onClick={clearFilters} size="sm" variant="outline" className="mt-4 text-xs">
                  Reset Filters
                </Button>
              ) : (
                <Button
                  onClick={() => {
                    setEditingQuestion(null);
                    setIsFormOpen(true);
                  }}
                  size="sm"
                  className="mt-4 bg-primary text-primary-foreground text-xs"
                >
                  <Plus className="w-4 h-4 mr-1" /> Create Question
                </Button>
              )}
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredQuestions.map((q, idx) => (
                <Card
                  key={q._id}
                  className="bg-card/95 border border-border/80 hover:border-foreground/20 transition-all duration-200 shadow-md hover:shadow-xl p-4 sm:p-5 space-y-3.5 sm:space-y-4 rounded-xl"
                >
                  {/* Card Header & Badges */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 border-b border-border/60 pb-3">
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                      <span className="text-xs font-mono font-bold text-muted-foreground mr-0.5">
                        #{idx + 1}
                      </span>
                      <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-[11px] sm:text-xs px-2 py-0.5 font-medium">
                        {q.topic}
                      </Badge>

                      <Badge
                        variant="outline"
                        className={`text-[11px] sm:text-xs px-2 py-0.5 font-semibold ${
                          q.difficulty === 'EASY'
                            ? 'bg-success/10 text-success border-success/20'
                            : q.difficulty === 'HARD'
                            ? 'bg-destructive/10 text-destructive border-destructive/20'
                            : 'bg-warning/10 text-warning border-warning/20'
                        }`}
                      >
                        {q.difficulty}
                      </Badge>

                      <Badge variant="outline" className="bg-muted/40 text-muted-foreground border-border text-[11px] sm:text-xs px-2 py-0.5">
                        {q.type === 'MULTIPLE_CHOICE' ? 'MULTIPLE CHOICE' : 'SINGLE CHOICE'}
                      </Badge>

                      <div className="text-[11px] sm:text-xs font-mono text-muted-foreground bg-muted/20 px-2 py-0.5 rounded border border-border/40">
                        <span className="text-foreground font-semibold">+{q.defaultMarks}</span> Marks
                        {q.negativePenalty > 0 && <span className="text-destructive font-medium ml-1">(-{q.negativePenalty})</span>}
                      </div>
                    </div>

                    {/* Actions Toolbar */}
                    <div className="flex items-center justify-end gap-1 shrink-0 pt-1 sm:pt-0">
                      {q.explanation && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleExplanation(q._id)}
                          className="h-8 px-2 text-[11px] sm:text-xs text-muted-foreground hover:text-foreground gap-1"
                        >
                          <Info className="w-3.5 h-3.5 text-primary" />
                          <span>{expandedExplanations[q._id] ? 'Hide' : 'Explanation'}</span>
                        </Button>
                      )}

                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setEditingQuestion(q);
                          setIsFormOpen(true);
                        }}
                        className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors rounded-lg"
                        title="Edit question"
                      >
                        <Edit3 className="w-4 h-4" />
                      </Button>

                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(q._id)}
                        className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors rounded-lg"
                        title="Delete question"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Question Stem (KaTeX Rendered) */}
                  <div className="text-xs sm:text-sm font-semibold text-foreground leading-relaxed pl-0.5 overflow-x-auto">
                    <MathRenderer content={q.stem} />
                  </div>

                  {/* Choice Options Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-2.5 pt-1">
                    {q.options?.map((opt: any, optIdx: number) => {
                      const optionLabel = String.fromCharCode(65 + optIdx); // A, B, C, D...
                      return (
                        <div
                          key={opt.id || optIdx}
                          className={`p-2.5 sm:p-3 rounded-lg border text-xs flex items-center justify-between transition-all duration-150 ${
                            opt.isCorrect
                              ? 'bg-success/10 border-success/30 text-foreground font-medium shadow-sm'
                              : 'bg-muted/20 border-border text-muted-foreground'
                          }`}
                        >
                          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 pr-2 overflow-x-auto">
                            <span
                              className={`h-5 w-5 rounded-md flex items-center justify-center text-[10px] font-bold shrink-0 ${
                                opt.isCorrect
                                  ? 'bg-success text-success-foreground'
                                  : 'bg-muted text-muted-foreground'
                              }`}
                            >
                              {optionLabel}
                            </span>
                            <div className="min-w-0">
                              <MathRenderer content={opt.text} inline />
                            </div>
                          </div>

                          {opt.isCorrect && (
                            <span className="flex items-center gap-1 text-[10px] sm:text-[11px] font-bold text-success shrink-0 pl-1.5">
                              <Check className="w-3.5 h-3.5" /> Correct
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Collapsible Explanation Box */}
                  {q.explanation && expandedExplanations[q._id] && (
                    <div className="p-3 sm:p-3.5 rounded-lg bg-primary/5 border border-primary/20 text-xs text-foreground space-y-1 animate-in fade-in slide-in-from-top-1 duration-200">
                      <p className="font-bold text-primary flex items-center gap-1.5">
                        <Info className="w-3.5 h-3.5" /> Explanation
                      </p>
                      <div className="text-muted-foreground leading-relaxed">
                        <MathRenderer content={q.explanation} />
                      </div>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </Suspense>

        {/* Question Form & Import Modals */}
        <QuestionFormModal
          open={isFormOpen}
          onOpenChange={setIsFormOpen}
          onSuccess={fetchQuestions}
          initialData={editingQuestion}
        />
        <BulkImportModal
          open={isImportOpen}
          onOpenChange={setIsImportOpen}
          onSuccess={fetchQuestions}
        />
      </div>
    </AdminGuard>
  );
}
