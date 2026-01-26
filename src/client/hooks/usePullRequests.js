/**
 * usePullRequests Hook
 *
 * Fetches pull requests with dependency review status.
 */

import { useQuery } from '@tanstack/react-query';
import { fetchAPI } from '../lib/api/client';

/**
 * Hook to fetch pull requests
 * @param {Object} options - Query options
 * @param {string} options.status - PR status filter ('open', 'closed', 'all')
 * @returns {Object} React Query result
 */
export function usePullRequests(options = {}) {
  const { status = 'all' } = options;

  return useQuery({
    queryKey: ['pullRequests', { status }],
    queryFn: () => fetchAPI(`/api/pull-requests?status=${status}`),
  });
}
