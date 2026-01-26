/**
 * useAlerts Hook
 *
 * Fetches Dependabot alerts from the API.
 */

import { useQuery } from '@tanstack/react-query';
import { fetchAPI } from '../lib/api/client';

/**
 * Hook to fetch Dependabot alerts
 * @param {Object} options - Query options
 * @param {string} options.state - Alert state filter ('open', 'fixed', 'dismissed')
 * @param {string} options.severity - Severity filter
 * @returns {Object} React Query result
 */
export function useAlerts(options = {}) {
  const { state = 'open', severity } = options;

  return useQuery({
    queryKey: ['alerts', { state, severity }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (state) params.set('state', state);
      if (severity) params.set('severity', severity);

      const queryString = params.toString();
      const endpoint = `/api/alerts${queryString ? `?${queryString}` : ''}`;

      return fetchAPI(endpoint);
    },
  });
}
