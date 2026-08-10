'use client';

import { Toaster as HotToaster, toast } from 'react-hot-toast';

const Toaster = ({ ...props }) => {
  return (
    <HotToaster
      position="top-center"
      toastOptions={{
        duration: 3000,
        style: {
          background: 'var(--popover)',
          color: 'var(--popover-foreground)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius)',
          fontSize: '0.875rem',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
        },
        success: {
          iconTheme: {
            primary: 'var(--success)',
            secondary: 'var(--popover)',
          },
        },
        error: {
          iconTheme: {
            primary: 'var(--destructive)',
            secondary: 'var(--popover)',
          },
        },
      }}
      {...props}
    />
  );
};

export { Toaster, toast };
