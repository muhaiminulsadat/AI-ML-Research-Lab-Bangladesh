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
import { bulkImportQuestionsAction } from '@/actions/quiz-question.action';
import Papa from 'papaparse';
import { toast } from 'react-hot-toast';
import { Upload, CheckCircle2, FileSpreadsheet } from 'lucide-react';

interface BulkImportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function BulkImportModal({ open, onOpenChange, onSuccess }: BulkImportModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [parsedCount, setParsedCount] = useState<number | null>(null);
  const [parsedData, setParsedData] = useState<any[]>([]);
  const [isImporting, setIsImporting] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);

    const isJson = selectedFile.name.endsWith('.json');
    const isCsv = selectedFile.name.endsWith('.csv');

    if (!isJson && !isCsv) {
      toast.error('Only JSON or CSV files are supported');
      return;
    }

    const reader = new FileReader();

    if (isJson) {
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (Array.isArray(parsed)) {
            setParsedData(parsed);
            setParsedCount(parsed.length);
          } else {
            toast.error('JSON file must contain an array of question objects');
          }
        } catch {
          toast.error('Invalid JSON file format');
        }
      };
      reader.readAsText(selectedFile);
    } else if (isCsv) {
      reader.onload = (event) => {
        Papa.parse(event.target?.result as string, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            const formatted = results.data.map((row: any) => {
              const correctRaw = String(row.correctOption || row.Correct || 'A').toUpperCase();
              const correctSet = new Set(correctRaw.split(/[,|\s]+/).map((s: string) => s.trim()));
              const isMultiChoice = row.type === 'MULTIPLE_CHOICE' || correctSet.size > 1;

              return {
                stem: row.stem || row.Question || '',
                topic: row.topic || row.Topic || 'General',
                type: row.type || (isMultiChoice ? 'MULTIPLE_CHOICE' : 'SINGLE_CHOICE'),
                difficulty: row.difficulty || 'MEDIUM',
                defaultMarks: parseFloat(row.defaultMarks || row.Marks || '2.0'),
                negativePenalty: parseFloat(row.negativePenalty || row.Penalty || '0.0'),
                explanation: row.explanation || row.Explanation || '',
                options: [
                  { id: 'opt_1', text: row.optionA || row.OptionA || '', isCorrect: correctSet.has('A') },
                  { id: 'opt_2', text: row.optionB || row.OptionB || '', isCorrect: correctSet.has('B') },
                  { id: 'opt_3', text: row.optionC || row.OptionC || '', isCorrect: correctSet.has('C') },
                  { id: 'opt_4', text: row.optionD || row.OptionD || '', isCorrect: correctSet.has('D') },
                ].filter((o) => Boolean(o.text)),
              };
            });

            setParsedData(formatted);
            setParsedCount(formatted.length);
          },
        });
      };
      reader.readAsText(selectedFile);
    }
  };

  const handleImport = async () => {
    if (parsedData.length === 0) {
      toast.error('No valid questions to import');
      return;
    }

    setIsImporting(true);
    try {
      const res = await bulkImportQuestionsAction(parsedData);
      if (res.success) {
        toast.success(`Successfully imported ${res.importedCount} questions!`);
        setFile(null);
        setParsedCount(null);
        setParsedData([]);
        onOpenChange(false);
        onSuccess();
      } else {
        toast.error(res.error || 'Import failed');
      }
    } catch {
      toast.error('Unexpected import error');
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-popover border-border text-popover-foreground">
        <DialogHeader className="border-b border-border pb-4">
          <DialogTitle className="text-xl font-semibold flex items-center gap-2 text-foreground">
            <Upload className="w-5 h-5 text-primary" /> Bulk Import Questions
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Upload JSON or CSV file with KaTeX stems, topics, and option keys.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <label className="flex flex-col items-center justify-center w-full h-36 border-2 border-dashed border-border hover:border-primary/50 rounded-xl cursor-pointer bg-muted/20 hover:bg-muted/40 transition-all duration-200">
            <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4">
              <FileSpreadsheet className="w-8 h-8 mb-2 text-muted-foreground" />
              <p className="mb-1 text-sm font-medium text-foreground">Click or drag JSON / CSV file</p>
              <p className="text-xs text-muted-foreground">JSON array of questions or standard CSV sheet</p>
            </div>
            <input type="file" accept=".json,.csv" className="hidden" onChange={handleFileChange} />
          </label>

          {parsedCount !== null && (
            <div className="p-3.5 rounded-lg bg-success/10 border border-success/20 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-success">
                <CheckCircle2 className="w-4 h-4" />
                <span>Found <strong>{parsedCount}</strong> valid question items in {file?.name}</span>
              </div>
            </div>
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
            disabled={!parsedCount || isImporting}
            onClick={handleImport}
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium active:scale-[0.98] transition-transform duration-150"
          >
            {isImporting ? 'Importing...' : 'Confirm Import'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
