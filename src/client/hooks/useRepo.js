/**
 * useRepo Hook
 *
 * Fetches repository information and GHAS status.
 */

import { useQuery } from '@tanstack/react-query';
import { fetchAPI } from '../lib/api/client';

/**
 * Hook to fetch repository information
 * @returns {Object} React Query result
 */
export function useRepo() {
  return useQuery({
    queryKey: ['repo'],
    queryFn: () => fetchAPI('/api/repo'),
    // Repo info changes infrequently, cache longer
    staleTime: 15 * 60 * 1000,
  });
}
