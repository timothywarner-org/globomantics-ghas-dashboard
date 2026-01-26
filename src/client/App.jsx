/**
 * Main Application Component
 *
 * Sets up React Query for data fetching, React Router for navigation,
 * and wraps everything in an error boundary.
 */

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ErrorBoundary } from './components/shared/ErrorBoundary';
import { Layout } from './components/layout/Layout';
import { DashboardPage } from './pages/DashboardPage';
import { DependenciesPage } from './pages/DependenciesPage';
import { PullRequestsPage } from './pages/PullRequestsPage';

// Configure React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Keep data fresh for 5 minutes
      staleTime: 5 * 60 * 1000,
      // Retry failed requests twice
      retry: 2,
      // Don't refetch on window focus (reduces API calls)
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Layout>
            <Routes>
              {/* Redirect root to dashboard */}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />

              {/* Main pages */}
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/dependencies" element={<DependenciesPage />} />
              <Route path="/pull-requests" element={<PullRequestsPage />} />

              {/* 404 fallback */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
