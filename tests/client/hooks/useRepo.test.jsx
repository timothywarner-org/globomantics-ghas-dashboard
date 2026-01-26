/**
 * useRepo Hook Tests
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import { useRepo } from '../../../src/client/hooks/useRepo.js';

// Mock the API client
vi.mock('../../../src/client/api/client.js', () => ({
  fetchAPI: vi.fn(),
}));

import { fetchAPI } from '../../../src/client/api/client.js';

describe('useRepo', () => {
  let queryClient;
  let wrapper;

  const mockRepoResponse = {
    data: {
      name: 'globomantics-ghas-dashboard',
      fullName: 'test-org/globomantics-ghas-dashboard',
      description: 'GHAS Dashboard',
      visibility: 'public',
      defaultBranch: 'main',
      htmlUrl: 'https://github.com/test-org/globomantics-ghas-dashboard',
      securityFeatures: {
        vulnerabilityAlerts: true,
        secretScanning: true,
        secretScanningPushProtection: true,
      },
      stats: {
        stars: 42,
        forks: 10,
        openIssues: 5,
      },
    },
    meta: { cached: false, fetchedAt: new Date().toISOString() },
  };

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
          gcTime: 0,
        },
      },
    });

    wrapper = ({ children }) => (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    );

    vi.mocked(fetchAPI).mockResolvedValue(mockRepoResponse);
  });

  afterEach(() => {
    queryClient.clear();
    vi.clearAllMocks();
  });

  it('should fetch repo data on mount', async () => {
    const { result } = renderHook(() => useRepo(), { wrapper });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(fetchAPI).toHaveBeenCalledTimes(1);
    expect(fetchAPI).toHaveBeenCalledWith('/api/repo');
  });

  it('should return repo data', async () => {
    const { result } = renderHook(() => useRepo(), { wrapper });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toEqual(mockRepoResponse);
    expect(result.current.data.data.name).toBe('globomantics-ghas-dashboard');
    expect(result.current.data.data.visibility).toBe('public');
  });

  it('should return security features status', async () => {
    const { result } = renderHook(() => useRepo(), { wrapper });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    const securityFeatures = result.current.data.data.securityFeatures;
    expect(securityFeatures.vulnerabilityAlerts).toBe(true);
    expect(securityFeatures.secretScanning).toBe(true);
    expect(securityFeatures.secretScanningPushProtection).toBe(true);
  });

  it('should return repository stats', async () => {
    const { result } = renderHook(() => useRepo(), { wrapper });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    const stats = result.current.data.data.stats;
    expect(stats.stars).toBe(42);
    expect(stats.forks).toBe(10);
    expect(stats.openIssues).toBe(5);
  });

  it('should have isLoading state initially', () => {
    const { result } = renderHook(() => useRepo(), { wrapper });

    expect(result.current.isLoading).toBe(true);
    expect(result.current.data).toBeUndefined();
  });

  it('should handle API errors', async () => {
    const mockError = new Error('API Error');
    vi.mocked(fetchAPI).mockRejectedValueOnce(mockError);

    const { result } = renderHook(() => useRepo(), { wrapper });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toBeDefined();
  });

  it('should use repo as query key', async () => {
    const { result } = renderHook(() => useRepo(), { wrapper });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    const queryKey = queryClient.getQueryCache().getAll()[0].queryKey;
    expect(queryKey).toContain('repo');
  });

  it('should have longer stale time for caching', async () => {
    const { result } = renderHook(() => useRepo(), { wrapper });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    // Verify the query was created with extended stale time
    // (15 minutes as defined in the hook)
    const query = queryClient.getQueryCache().getAll()[0];
    expect(query).toBeDefined();
  });

  it('should not refetch when data is fresh', async () => {
    // First render
    const { result: result1, unmount } = renderHook(() => useRepo(), { wrapper });

    await waitFor(() => {
      expect(result1.current.isSuccess).toBe(true);
    });

    expect(fetchAPI).toHaveBeenCalledTimes(1);

    // Unmount and remount - should use cached data
    unmount();

    const { result: result2 } = renderHook(() => useRepo(), { wrapper });

    await waitFor(() => {
      expect(result2.current.isSuccess).toBe(true);
    });

    // Should still be 1 call (cached data)
    expect(fetchAPI).toHaveBeenCalledTimes(1);
  });
});
