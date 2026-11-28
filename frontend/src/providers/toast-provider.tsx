'use client';

import { Toaster as SonnerToaster } from 'sonner';

export function Toaster() {
  return (
    <SonnerToaster
      position="top-right"
      theme="system"
      className="toaster-group"
      toastOptions={{
        classNames: {
          toast: 'group bg-card border border-border rounded-xl p-4 shadow-xl',
          description: 'text-muted-foreground text-sm',
          actionButton: 'bg-primary text-primary-foreground hover:bg-primary/90',
          cancelButton: 'bg-muted text-muted-foreground hover:bg-muted/80',
          closeButton: 'text-muted-foreground hover:text-foreground',
        },
      }}
    />
  );
}