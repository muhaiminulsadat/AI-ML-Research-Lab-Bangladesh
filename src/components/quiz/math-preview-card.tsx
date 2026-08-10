'use client';

import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { MathRenderer } from './math-renderer';
import { Sigma, Sparkles } from 'lucide-react';

const INITIAL_DEMO_TEXT = `Evaluate loss $\\mathcal{L}_{CE} = -\\sum y_i \\log(\\hat{y}_i)$ for matrix update:

$$ W^{(l+1)} = W^{(l)} - \\eta \\frac{\\partial \\mathcal{L}}{\\partial W^{(l)}} $$

Where $\\mathbf{X}^T\\mathbf{X}$ is symmetric non-singular matrix.`;

export function MathPreviewCard() {
  const [input, setInput] = useState(INITIAL_DEMO_TEXT);

  return (
    <Card className="bg-card/90 border-border backdrop-blur-xl shadow-2xl transition-all duration-200">
      <CardHeader className="border-b border-border pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary/10 border border-primary/20 text-primary">
              <Sigma className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold tracking-tight text-foreground">
                KaTeX Math Formula Engine
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground">
                Live inline ($ ... $) and display ($$ ... $$) LaTeX equation parser
              </CardDescription>
            </div>
          </div>
          <Badge variant="outline" className="bg-success/10 text-success border-success/20 px-2.5 py-1 text-xs">
            <Sparkles className="w-3 h-3 mr-1" /> Ready
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-6 space-y-6">
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            LaTeX String Input
          </label>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={4}
            className="font-mono text-sm bg-muted/40 border-border focus:border-primary/50 transition-colors"
            placeholder="Type text with $ inline math $ or $$ display math $$..."
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Rendered Preview Output
          </label>
          <div className="p-4 rounded-lg bg-background border border-border min-h-[100px] flex items-center">
            <MathRenderer content={input} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
