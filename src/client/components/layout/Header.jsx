/**
 * Header Component
 *
 * Top navigation bar with Globomantics branding and repository info.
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
    <header className="bg-globo-dark text-white shadow-lg fixed top-0 left-0 right-0 z-50">
      <div className="px-6 py-3">
        <div className="flex items-center justify-between">
          {/* Logo and Title */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-4">
              {/* Globomantics Logo */}
              <img
                src="/globomantics-logo-white.png"
                alt="Globomantics"
                className="h-10 w-auto"
              />
              <div className="border-l border-globo-accent/30 pl-4">
                <p className="text-sm font-semibold text-globo-accent">GHAS Security Dashboard</p>
                <p className="text-xs text-globo-text-medium">Robotics Division</p>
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
                className="flex items-center gap-2 bg-globo-primary/20 hover:bg-globo-primary/30 border border-globo-primary/30 px-4 py-2 rounded-lg transition-colors"
              >
                <Github className="w-5 h-5 text-globo-accent" />
                <span className="font-mono text-sm text-globo-accent">{repo.fullName}</span>
                <ExternalLink className="w-4 h-4 text-globo-text-medium" />
              </a>
            )}

            {isLoading && (
              <div className="flex items-center gap-2 bg-globo-primary/20 px-4 py-2 rounded-lg">
                <div className="w-4 h-4 border-2 border-globo-primary/30 border-t-globo-accent rounded-full animate-spin" />
                <span className="text-sm text-globo-accent">Loading...</span>
              </div>
            )}

            {/* Refresh Button */}
            <button
              onClick={handleRefresh}
              className="flex items-center gap-2 bg-globo-primary hover:bg-globo-primary-dark text-white px-4 py-2 rounded-lg transition-colors"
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
