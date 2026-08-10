'use client';

import React, { useState, useEffect } from 'react';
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
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { MathRenderer } from './math-renderer';
import { getQuestionsAction } from '@/actions/quiz-question.action';
import { Search, Sparkles } from 'lucide-react';

interface QuestionPickerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedIds: string[];
  onConfirm: (selectedIds: string[]) => void;
}

export function QuestionPickerModal({
  open,
  onOpenChange,
  selectedIds,
  onConfirm,
}: QuestionPickerModalProps) {
  const [questions, setQuestions] = useState<any[]>([]);
  const [tempSelected, setTempSelected] = useState<string[]>(selectedIds);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setTempSelected(selectedIds);
      fetchQuestions();
    }
  }, [open, selectedIds]);

  const fetchQuestions = async () => {
    setIsLoading(true);
    try {
      const res = await getQuestionsAction({ search });
      if (res.success && res.data) {
        setQuestions(res.data);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSelect = (id: string) => {
    if (tempSelected.includes(id)) {
      setTempSelected(tempSelected.filter((item) => item !== id));
    } else {
      setTempSelected([...tempSelected, id]);
    }
  };

  const handleConfirm = () => {
    onConfirm(tempSelected);
    onOpenChange(false);
  };

  const totalSelectedMarks = questions
    .filter((q) => tempSelected.includes(q._id))
    .reduce((sum, q) => sum + (q.defaultMarks || 0), 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl bg-popover border-border text-popover-foreground max-h-[85vh] flex flex-col">
        <DialogHeader className="border-b border-border pb-4">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl font-semibold flex items-center gap-2 text-foreground">
                <Sparkles className="w-5 h-5 text-primary" /> Select Questions from Question Bank
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                Pick questions to attach to this workshop assessment
              </DialogDescription>
            </div>
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 font-mono text-xs px-3 py-1">
              {tempSelected.length} Selected ({totalSelectedMarks} Marks)
            </Badge>
          </div>
        </DialogHeader>

        <div className="p-3 border-b border-border">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Filter by stem or topic..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchQuestions()}
              className="pl-9 bg-muted/40 border-border text-sm"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3">
          {isLoading ? (
            <div className="text-center py-8 text-xs text-muted-foreground">Loading Question Bank...</div>
          ) : questions.length === 0 ? (
            <div className="text-center py-8 text-xs text-muted-foreground">No questions found in database.</div>
          ) : (
            questions.map((q) => {
              const isChecked = tempSelected.includes(q._id);
              return (
                <div
                  key={q._id}
                  onClick={() => toggleSelect(q._id)}
                  className={`p-3.5 rounded-xl border transition-all duration-150 cursor-pointer flex items-start gap-3 ${
                    isChecked
                      ? 'bg-primary/10 border-primary/40 shadow-lg shadow-primary/5'
                      : 'bg-muted/20 border-border hover:border-foreground/20'
                  }`}
                >
                  <Checkbox checked={isChecked} onCheckedChange={() => toggleSelect(q._id)} className="mt-1" />
                  <div className="flex-1 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-[10px] bg-muted/50 text-muted-foreground border-border">
                        {q.topic}
                      </Badge>
                      <Badge variant="outline" className="text-[10px] bg-muted/50 text-muted-foreground border-border">
                        {q.difficulty}
                      </Badge>
                      <span className="text-xs font-mono text-muted-foreground">+{q.defaultMarks} Marks</span>
                    </div>
                    <div className="text-xs text-foreground font-medium">
                      <MathRenderer content={q.stem} />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <DialogFooter className="border-t border-border pt-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="bg-muted/30 border-border text-muted-foreground active:scale-[0.98] transition-transform duration-150"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium active:scale-[0.98] transition-transform duration-150"
          >
            Confirm Selection ({tempSelected.length})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
