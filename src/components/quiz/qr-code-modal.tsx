'use client';

import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { toast } from 'react-hot-toast';
import { QrCode, Copy } from 'lucide-react';

interface QRCodeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  code: string;
}

export function QRCodeModal({ open, onOpenChange, code }: QRCodeModalProps) {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const quizUrl = `${origin}/quiz/${code}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(quizUrl);
    toast.success('Quiz URL copied to clipboard');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-popover border-border text-popover-foreground text-center">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold flex items-center justify-center gap-2 text-foreground">
            <QrCode className="w-5 h-5 text-primary" /> Workshop Access QR Code
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Display this QR code on workshop presentation screen for instant participant access.
          </DialogDescription>
        </DialogHeader>

        <div className="py-6 flex flex-col items-center justify-center space-y-4">
          <div className="p-4 rounded-2xl bg-white border-4 border-primary/40 shadow-2xl shadow-primary/20">
            <QRCodeSVG value={quizUrl} size={220} level="H" includeMargin />
          </div>

          <div className="space-y-1">
            <span className="text-xs uppercase tracking-widest text-muted-foreground">Quiz Access Code</span>
            <div className="font-mono text-2xl font-bold tracking-widest text-primary">{code}</div>
          </div>

          <div className="p-2.5 rounded-lg bg-muted/40 border border-border w-full flex items-center justify-between text-xs font-mono text-muted-foreground">
            <span className="truncate max-w-[260px]">{quizUrl}</span>
            <Button
              size="icon"
              variant="ghost"
              onClick={handleCopy}
              className="h-7 w-7 text-foreground hover:text-primary hover:bg-primary/10"
            >
              <Copy className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
