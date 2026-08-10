'use client';

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { MathRenderer } from './math-renderer';
import { createQuestionAction, updateQuestionAction } from '@/actions/quiz-question.action';
import { toast } from 'react-hot-toast';
import { Plus, Trash2, HelpCircle, Eye, Sparkles, Edit3, ShieldAlert } from 'lucide-react';

interface QuestionFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  initialData?: any | null;
}

export function QuestionFormModal({ open, onOpenChange, onSuccess, initialData }: QuestionFormModalProps) {
  const [stem, setStem] = useState('');
  const [topic, setTopic] = useState('Neural Networks');
  const [type, setType] = useState<'SINGLE_CHOICE' | 'MULTIPLE_CHOICE' | 'TRUE_FALSE'>('SINGLE_CHOICE');
  const [difficulty, setDifficulty] = useState<'EASY' | 'MEDIUM' | 'HARD'>('MEDIUM');
  const [defaultMarks, setDefaultMarks] = useState('2.0');
  const [enableNegativeMarking, setEnableNegativeMarking] = useState(false);
  const [negativePenalty, setNegativePenalty] = useState('0.0');
  const [explanation, setExplanation] = useState('');
  const [options, setOptions] = useState<Array<{ id: string; text: string; isCorrect: boolean }>>([
    { id: 'opt_1', text: 'Option A', isCorrect: true },
    { id: 'opt_2', text: 'Option B', isCorrect: false },
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  React.useEffect(() => {
    if (initialData && open) {
      setStem(initialData.stem || '');
      setTopic(initialData.topic || 'General');
      setType(initialData.type || 'SINGLE_CHOICE');
      setDifficulty(initialData.difficulty || 'MEDIUM');
      setDefaultMarks(String(initialData.defaultMarks ?? '2.0'));
      const initialPenalty = Number(initialData.negativePenalty ?? 0);
      setEnableNegativeMarking(initialPenalty > 0);
      setNegativePenalty(String(initialPenalty));
      setExplanation(initialData.explanation || '');
      setOptions(initialData.options && initialData.options.length > 0 ? initialData.options : [
        { id: 'opt_1', text: 'Option A', isCorrect: true },
        { id: 'opt_2', text: 'Option B', isCorrect: false },
      ]);
    } else if (!initialData && open) {
      setStem('');
      setExplanation('');
      setEnableNegativeMarking(false);
      setNegativePenalty('0.0');
    }
  }, [initialData, open]);

  const handleAddOption = () => {
    const nextId = `opt_${options.length + 1}`;
    setOptions([...options, { id: nextId, text: '', isCorrect: false }]);
  };

  const handleRemoveOption = (index: number) => {
    if (options.length <= 2) {
      toast.error('Question must have at least 2 options');
      return;
    }
    setOptions(options.filter((_, i) => i !== index));
  };

  const handleOptionTextChange = (index: number, text: string) => {
    const updated = [...options];
    updated[index].text = text;
    setOptions(updated);
  };

  const handleOptionCorrectToggle = (index: number) => {
    const updated = options.map((opt, i) => {
      if (type === 'SINGLE_CHOICE' || type === 'TRUE_FALSE') {
        return { ...opt, isCorrect: i === index };
      }
      if (i === index) {
        return { ...opt, isCorrect: !opt.isCorrect };
      }
      return opt;
    });
    setOptions(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stem.trim()) {
      toast.error('Question stem is required');
      return;
    }
    if (!topic.trim()) {
      toast.error('Topic is required');
      return;
    }

    const hasCorrect = options.some((o) => o.isCorrect);
    if (!hasCorrect) {
      toast.error('Select at least one correct option');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        stem,
        topic,
        type,
        difficulty,
        defaultMarks: parseFloat(defaultMarks) || 2.0,
        negativePenalty: enableNegativeMarking ? (parseFloat(negativePenalty) || 0.5) : 0.0,
        explanation: explanation || undefined,
        options,
      };

      const res = initialData?._id
        ? await updateQuestionAction(initialData._id, payload)
        : await createQuestionAction(payload);

      if (res.success) {
        toast.success(initialData?._id ? 'Question updated successfully' : 'Question added to Question Bank');
        if (!initialData) {
          setStem('');
          setExplanation('');
        }
        onOpenChange(false);
        onSuccess();
      } else {
        toast.error(res.error || 'Failed to save question');
      }
    } catch {
      toast.error('An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-popover border-border text-popover-foreground max-h-[90vh] overflow-y-auto custom-scrollbar">
        <DialogHeader className="border-b border-border pb-4">
          <DialogTitle className="text-xl font-semibold flex items-center gap-2 text-foreground">
            {initialData?._id ? <Edit3 className="w-5 h-5 text-primary" /> : <Sparkles className="w-5 h-5 text-primary" />}
            {initialData?._id ? 'Edit Question' : 'Create Question'}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Supports inline KaTeX math ($...$) and display formulas ($$...$$).
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 pt-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider">Topic Tag</Label>
              <Input
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Neural Networks, Optimization"
                className="bg-muted/40 border-border text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider">Difficulty Level</Label>
              <Select value={difficulty} onValueChange={(val: any) => setDifficulty(val)}>
                <SelectTrigger className="bg-muted/40 border-border text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border text-popover-foreground">
                  <SelectItem value="EASY">Easy</SelectItem>
                  <SelectItem value="MEDIUM">Medium</SelectItem>
                  <SelectItem value="HARD">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider">Question Type</Label>
              <Select value={type} onValueChange={(val: any) => setType(val)}>
                <SelectTrigger className="bg-muted/40 border-border text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border text-popover-foreground">
                  <SelectItem value="SINGLE_CHOICE">Single Choice</SelectItem>
                  <SelectItem value="MULTIPLE_CHOICE">Multiple Choice</SelectItem>
                  <SelectItem value="TRUE_FALSE">True / False</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider">Default Marks (+)</Label>
              <Input
                type="number"
                step="0.5"
                value={defaultMarks}
                onChange={(e) => setDefaultMarks(e.target.value)}
                className="bg-muted/40 border-border text-sm"
              />
            </div>
          </div>

          {/* Negative Marking Toggle Control */}
          <div className="p-3.5 rounded-xl border border-border/80 bg-muted/20 space-y-3">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-sm font-semibold flex items-center gap-1.5 text-foreground">
                  <ShieldAlert className="w-4 h-4 text-warning" /> Negative Marking Penalty
                </Label>
                <p className="text-xs text-muted-foreground">Deduct marks for incorrect answers on this question</p>
              </div>
              <Switch
                checked={enableNegativeMarking}
                onCheckedChange={(checked) => {
                  setEnableNegativeMarking(checked);
                  if (checked && (parseFloat(negativePenalty) <= 0 || !negativePenalty)) {
                    setNegativePenalty('0.5');
                  }
                }}
              />
            </div>

            {enableNegativeMarking && (
              <div className="pt-2 border-t border-border/40 flex items-center justify-between gap-3">
                <Label className="text-xs text-muted-foreground">Penalty Marks Deducted (-):</Label>
                <Input
                  type="number"
                  step="0.25"
                  min="0.1"
                  value={negativePenalty}
                  onChange={(e) => setNegativePenalty(e.target.value)}
                  placeholder="e.g. 0.5"
                  className="w-32 bg-background border-border text-sm font-mono text-destructive font-bold h-8"
                />
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground uppercase tracking-wider">Question Stem (LaTeX)</Label>
            <Textarea
              value={stem}
              onChange={(e) => setStem(e.target.value)}
              placeholder="e.g. Calculate loss $\mathcal{L} = -\sum y \log(\hat{y})$..."
              rows={3}
              className="bg-muted/40 border-border font-mono text-sm"
            />
            {stem.trim() && (
              <div className="p-3 rounded-lg bg-background border border-border space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                  <Eye className="w-3.5 h-3.5 text-primary" /> Live Math Preview:
                </div>
                <MathRenderer content={stem} />
              </div>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider">Answer Options</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddOption}
                className="text-xs bg-muted/30 border-border active:scale-[0.98] transition-transform duration-150"
              >
                <Plus className="w-3.5 h-3.5 mr-1" /> Add Option
              </Button>
            </div>

            <div className="space-y-2.5">
              {options.map((opt, idx) => (
                <div key={opt.id} className="flex items-center gap-2 p-2 rounded-lg bg-muted/20 border border-border">
                  <button
                    type="button"
                    onClick={() => handleOptionCorrectToggle(idx)}
                    className={`w-5 h-5 rounded flex items-center justify-center text-xs font-semibold border transition-all duration-150 ${
                      opt.isCorrect
                        ? 'bg-success border-success text-success-foreground shadow-lg'
                        : 'border-border hover:border-foreground/30 text-muted-foreground'
                    }`}
                  >
                    {opt.isCorrect ? '✓' : ''}
                  </button>
                  <Input
                    value={opt.text}
                    onChange={(e) => handleOptionTextChange(idx, e.target.value)}
                    placeholder={`Option ${idx + 1} text or math...`}
                    className="flex-1 bg-transparent border-none text-sm focus-visible:ring-0"
                  />
                  {opt.text.includes('$') && (
                    <div className="px-2 py-1 max-w-[150px] overflow-hidden truncate text-xs bg-muted/60 rounded border border-border">
                      <MathRenderer content={opt.text} inline />
                    </div>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveOption(idx)}
                    className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground uppercase tracking-wider">Explanation (Post-Quiz)</Label>
            <Textarea
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Explanation displayed when quiz closes..."
              rows={2}
              className="bg-muted/40 border-border text-sm"
            />
          </div>

          <DialogFooter className="pt-3 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="bg-muted/30 border-border text-muted-foreground active:scale-[0.98] transition-transform duration-150"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium active:scale-[0.98] transition-transform duration-150"
            >
              {isSubmitting ? 'Saving...' : 'Save Question'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
