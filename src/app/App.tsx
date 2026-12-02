import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router/dom';

import { AuthProvider } from '@/contexts/AuthProvider';
import { AccessibilityProvider } from '@/features/accessibility';
import { queryClient } from '@/lib/query-client';

import { router } from './router';

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AccessibilityProvider>
          <RouterProvider router={router} />
        </AccessibilityProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
