import React from 'react';

export default function QuizLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#090A0F] text-foreground font-sans selection:bg-primary/20 selection:text-primary overflow-x-hidden">
      {children}
    </div>
  );
}
