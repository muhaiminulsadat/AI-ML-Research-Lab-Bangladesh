'use client';

import React, { useMemo } from 'react';
import katex from 'katex';
import { cn } from '@/lib/utils';

interface MathRendererProps {
  content: string;
  className?: string;
  inline?: boolean;
}

interface TextSegment {
  type: 'text' | 'inline-math' | 'display-math';
  value: string;
}

export function parseMathContent(text: string): TextSegment[] {
  if (!text) return [];

  const segments: TextSegment[] = [];
  const displayRegex = /\$\$([\s\S]+?)\$\$/g;
  const inlineRegex = /\$([^\$\n]+?)\$/g;

  let lastIndex = 0;
  const matches: Array<{ start: number; end: number; type: 'display-math' | 'inline-math'; latex: string }> = [];

  let match: RegExpExecArray | null;

  while ((match = displayRegex.exec(text)) !== null) {
    matches.push({
      start: match.index,
      end: displayRegex.lastIndex,
      type: 'display-math',
      latex: match[1].trim(),
    });
  }

  while ((match = inlineRegex.exec(text)) !== null) {
    const isInsideDisplay = matches.some(
      (m) => m.type === 'display-math' && match!.index >= m.start && match!.index < m.end
    );
    if (!isInsideDisplay) {
      matches.push({
        start: match.index,
        end: inlineRegex.lastIndex,
        type: 'inline-math',
        latex: match[1].trim(),
      });
    }
  }

  matches.sort((a, b) => a.start - b.start);

  for (const m of matches) {
    if (m.start > lastIndex) {
      segments.push({
        type: 'text',
        value: text.slice(lastIndex, m.start),
      });
    }
    segments.push({
      type: m.type,
      value: m.latex,
    });
    lastIndex = m.end;
  }

  if (lastIndex < text.length) {
    segments.push({
      type: 'text',
      value: text.slice(lastIndex),
    });
  }

  return segments;
}

export function MathRenderer({ content, className, inline = false }: MathRendererProps) {
  const segments = useMemo(() => parseMathContent(content), [content]);

  if (!content) return null;

  return (
    <span className={cn('inline-wrap text-foreground/90 font-normal leading-relaxed break-words', className)}>
      {segments.map((segment, idx) => {
        if (segment.type === 'text') {
          return <span key={idx}>{segment.value}</span>;
        }

        const isDisplay = segment.type === 'display-math' && !inline;

        try {
          const html = katex.renderToString(segment.value, {
            displayMode: isDisplay,
            throwOnError: false,
          });

          return (
            <span
              key={idx}
              className={cn(
                'katex-rendered transition-opacity duration-150',
                isDisplay
                  ? 'my-3 py-2 px-3 sm:px-4 bg-muted/50 border border-border rounded-lg justify-center w-full max-w-full overflow-x-auto custom-scrollbar touch-pan-x block text-center'
                  : 'mx-0.5 max-w-[85vw] sm:max-w-full overflow-x-auto inline-block align-middle'
              )}
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        } catch {
          return (
            <code key={idx} className="text-destructive bg-destructive/10 px-1 py-0.5 rounded text-xs font-mono">
              {segment.value}
            </code>
          );
        }
      })}
    </span>
  );
}
