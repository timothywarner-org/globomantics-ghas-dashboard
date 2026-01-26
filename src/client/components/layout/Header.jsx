/**
 * Header Component
 *
 * Top navigation bar with logo and repository info.
 */

import { RefreshCw, ExternalLink, Github } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useRepo } from '../../hooks/useRepo';

export function Header() {
  const queryClient = useQueryClient();
  const { data: repoData, isLoading } = useRepo();

  const handleRefresh = () => {
    // Invalidate all queries to force fresh data
    queryClient.invalidateQueries();
  };

  const repo = repoData?.data;

  return (
    <header className="bg-globo-primary text-white shadow-lg fixed top-0 left-0 right-0 z-50">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo and Title */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              {/* Globomantics Logo */}
              <div className="w-10 h-10 bg-globo-accent rounded-lg flex items-center justify-center">
                <span className="text-2xl font-bold text-white">G</span>
              </div>
              <div>
                <h1 className="text-xl font-bold">Globomantics</h1>
                <p className="text-sm text-blue-200">GHAS Security Dashboard</p>
              </div>
            </div>
          </div>

          {/* Repository Info and Actions */}
          <div className="flex items-center gap-4">
            {/* Repository Badge */}
            {repo && (
              <a
                href={repo.htmlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition-colors"
              >
                <Github className="w-5 h-5" />
                <span className="font-mono text-sm">{repo.fullName}</span>
                <ExternalLink className="w-4 h-4 opacity-60" />
              </a>
            )}

            {isLoading && (
              <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-lg">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span className="text-sm">Loading...</span>
              </div>
            )}

            {/* Refresh Button */}
            <button
              onClick={handleRefresh}
              className="flex items-center gap-2 bg-globo-accent hover:bg-orange-500 px-4 py-2 rounded-lg transition-colors"
              title="Refresh all data"
            >
              <RefreshCw className="w-5 h-5" />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
