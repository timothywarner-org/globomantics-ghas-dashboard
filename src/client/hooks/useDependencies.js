/**
 * useDependencies Hook
 *
 * Fetches parsed dependencies with vulnerability correlation.
 */

import { useQuery } from '@tanstack/react-query';
import { fetchAPI } from '../lib/api/client';

/**
 * Hook to fetch dependencies
 * @param {Object} options - Query options
 * @param {string} options.type - Dependency type filter ('direct', 'transitive', 'all')
 * @returns {Object} React Query result
 */
export function useDependencies(options = {}) {
  const { type = 'all' } = options;

  return useQuery({
    queryKey: ['dependencies', { type }],
    queryFn: () => fetchAPI(`/api/dependencies?type=${type}`),
  });
}
