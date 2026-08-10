'use client';

import React, { useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { startAttemptAction } from '@/actions/quiz-participant.action';
import { toast } from 'react-hot-toast';
import { Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';

interface QuizEntryPageProps {
  params: Promise<{ code: string }>;
}

export default function QuizEntryPage({ params }: QuizEntryPageProps) {
  const { code } = use(params);
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [institution, setInstitution] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Please enter your full name');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await startAttemptAction(code, {
        name,
        email,
        institution,
      });

      if (res.success && res.attemptId) {
        if (res.resumed) {
          toast.success('Welcome back! Resuming your active quiz attempt...');
        } else {
          toast.success('Registration complete! Starting assessment...');
        }
        router.push(`/quiz/${code}/attempt`);
      } else {
        toast.error(res.error || 'Failed to enter quiz session');
      }
    } catch {
      toast.error('An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 md:p-6 bg-grid-subtle">
      <Card className="max-w-md w-full bg-card/90 border-border shadow-2xl backdrop-blur-xl">
        <CardHeader className="text-center border-b border-border pb-6">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-3">
            <Sparkles className="w-6 h-6" />
          </div>
          <Badge variant="outline" className="mx-auto font-mono bg-primary/10 text-primary border-primary/20 text-xs px-3 py-1 mb-2">
            QUIZ CODE: {code.toUpperCase()}
          </Badge>
          <CardTitle className="text-xl font-bold text-foreground tracking-tight">
            AI/ML Workshop Assessment
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground mt-1">
            Zero-account participant onboarding. Enter your details to begin.
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider">Full Name</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Muhaiminul Islam Sadat"
                required
                className="bg-muted/40 border-border text-sm focus:border-primary/50"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider">Email Address</Label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="muhaiminulsadat@gmail.com"
                required
                className="bg-muted/40 border-border text-sm focus:border-primary/50"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider">Institution / Organization (Optional)</Label>
              <Input
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="e.g. BUET"
                className="bg-muted/40 border-border text-sm focus:border-primary/50"
              />
            </div>

            <div className="p-3 rounded-lg bg-muted/30 border border-border text-[11px] text-muted-foreground space-y-1">
              <div className="flex items-center gap-1.5 text-foreground font-medium">
                <ShieldCheck className="w-3.5 h-3.5 text-success" /> Active Session Guarantee
              </div>
              <p>Re-entering with the same email automatically resumes your timer & saved answers.</p>
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-5 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-lg shadow-primary/20 active:scale-[0.98] transition-transform duration-150 text-sm"
            >
              {isSubmitting ? 'Verifying Session...' : 'Start Assessment'} <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
