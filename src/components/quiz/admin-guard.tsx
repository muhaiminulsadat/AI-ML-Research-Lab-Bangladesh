'use client';

import React from 'react';
import Link from 'next/link';
import { authClient } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { ShieldAlert, LogIn, ArrowLeft } from 'lucide-react';

interface AdminGuardProps {
  children: React.ReactNode;
}

export function AdminGuard({ children }: AdminGuardProps) {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-sm text-muted-foreground">
        Checking admin authorizations...
      </div>
    );
  }

  const userRole = session?.user?.role;
  const isAdmin = userRole === 'admin';

  if (!session?.user || !isAdmin) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <Card className="max-w-md w-full bg-card/90 border-border shadow-2xl backdrop-blur-xl text-center">
          <CardHeader className="pb-4 border-b border-border">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-destructive/10 border border-destructive/30 flex items-center justify-center text-destructive mb-3 shadow-lg shadow-destructive/10">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <CardTitle className="text-xl font-bold text-foreground">Access Restricted</CardTitle>
            <CardDescription className="text-xs text-muted-foreground mt-1">
              Quiz management, question banks, and live room controls require an active <strong>Admin</strong> account.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="p-3 rounded-lg bg-muted/30 border border-border text-xs text-muted-foreground">
              Current Role: <span className="font-semibold text-foreground">{userRole || 'Guest / Unauthenticated'}</span>
            </div>

            <div className="flex items-center gap-3">
              <Link href="/" className="flex-1">
                <Button variant="outline" className="w-full text-xs bg-muted/30 border-border text-muted-foreground">
                  <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Return Home
                </Button>
              </Link>
              <Link href="/login" className="flex-1">
                <Button className="w-full text-xs bg-primary hover:bg-primary/90 text-primary-foreground font-medium">
                  <LogIn className="w-3.5 h-3.5 mr-1" /> Admin Login
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
