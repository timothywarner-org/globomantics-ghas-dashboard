/**
 * useAlerts Hook Tests
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import { useAlerts } from '../../../src/client/hooks/useAlerts.js';

// Mock the API client
vi.mock('../../../src/client/api/client.js', () => ({
  fetchAPI: vi.fn(),
}));

import { fetchAPI } from '../../../src/client/api/client.js';

describe('useAlerts', () => {
  let queryClient;
  let wrapper;

  const mockAlertsResponse = {
    data: {
      total: 3,
      bySeverity: { critical: 1, high: 1, medium: 0, low: 1 },
      alerts: [
        { number: 1, state: 'open', securityAdvisory: { severity: 'critical' } },
        { number: 2, state: 'open', securityAdvisory: { severity: 'high' } },
        { number: 3, state: 'open', securityAdvisory: { severity: 'low' } },
      ],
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

    vi.mocked(fetchAPI).mockResolvedValue(mockAlertsResponse);
  });

  afterEach(() => {
    queryClient.clear();
    vi.clearAllMocks();
  });

  it('should fetch alerts on mount', async () => {
    const { result } = renderHook(() => useAlerts(), { wrapper });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(fetchAPI).toHaveBeenCalledTimes(1);
  });

  it('should call API with default state parameter', async () => {
    const { result } = renderHook(() => useAlerts(), { wrapper });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(fetchAPI).toHaveBeenCalledWith('/api/alerts?state=open');
  });

  it('should call API with custom state parameter', async () => {
    const { result } = renderHook(() => useAlerts({ state: 'fixed' }), { wrapper });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(fetchAPI).toHaveBeenCalledWith('/api/alerts?state=fixed');
  });

  it('should call API with severity parameter', async () => {
    const { result } = renderHook(
      () => useAlerts({ state: 'open', severity: 'critical' }),
      { wrapper }
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(fetchAPI).toHaveBeenCalledWith('/api/alerts?state=open&severity=critical');
  });

  it('should return alerts data', async () => {
    const { result } = renderHook(() => useAlerts(), { wrapper });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toEqual(mockAlertsResponse);
    expect(result.current.data.data.total).toBe(3);
    expect(result.current.data.data.alerts).toHaveLength(3);
  });

  it('should have isLoading state initially', () => {
    const { result } = renderHook(() => useAlerts(), { wrapper });

    expect(result.current.isLoading).toBe(true);
    expect(result.current.data).toBeUndefined();
  });

  it('should handle API errors', async () => {
    const mockError = new Error('API Error');
    vi.mocked(fetchAPI).mockRejectedValueOnce(mockError);

    const { result } = renderHook(() => useAlerts(), { wrapper });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toBeDefined();
  });

  it('should use correct query key', async () => {
    const { result } = renderHook(
      () => useAlerts({ state: 'open', severity: 'high' }),
      { wrapper }
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    // Query key should include state and severity
    const queryKey = queryClient.getQueryCache().getAll()[0].queryKey;
    expect(queryKey).toContain('alerts');
    expect(queryKey[1]).toEqual({ state: 'open', severity: 'high' });
  });

  it('should not include severity in URL if not provided', async () => {
    const { result } = renderHook(() => useAlerts({ state: 'dismissed' }), { wrapper });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(fetchAPI).toHaveBeenCalledWith('/api/alerts?state=dismissed');
    // Should NOT include severity=undefined in URL
    expect(fetchAPI).not.toHaveBeenCalledWith(expect.stringContaining('severity'));
  });
});
