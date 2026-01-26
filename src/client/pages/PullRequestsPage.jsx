/**
 * Pull Requests Page
 *
 * Displays PRs with dependency changes and dependency review status.
 */

import { useState } from 'react';
import {
  GitPullRequest,
  ExternalLink,
  Bot,
  CheckCircle,
  XCircle,
  Clock,
  Filter,
  FileCode,
} from 'lucide-react';
import { usePullRequests } from '../hooks/usePullRequests';
import { useRepo } from '../hooks/useRepo';
import { LoadingSpinner } from '../components/shared/LoadingSpinner';
import { ErrorState } from '../components/shared/ErrorState';
import { EmptyState } from '../components/shared/EmptyState';
import { ExamTip } from '../components/shared/ExamTip';

function formatDate(dateString) {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function PRStatusBadge({ status, conclusion }) {
  if (status === 'completed') {
    if (conclusion === 'success') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
          <CheckCircle className="w-3 h-3" />
          Passed
        </span>
      );
    }
    if (conclusion === 'failure') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
          <XCircle className="w-3 h-3" />
          Failed
        </span>
      );
    }
  }

  if (status === 'in_progress' || status === 'queued') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
        <Clock className="w-3 h-3 animate-spin" />
        Running
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
      <Clock className="w-3 h-3" />
      Pending
    </span>
  );
}

export function PullRequestsPage() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [showDependabotOnly, setShowDependabotOnly] = useState(false);

  const { data, isLoading, error, refetch } = usePullRequests({ status: statusFilter });
  const repoQuery = useRepo();
  const repo = repoQuery.data?.data;
  const pullsUrl = repo?.htmlUrl ? `${repo.htmlUrl}/pulls` : null;

  if (isLoading) {
    return (
      <div className="py-12">
        <LoadingSpinner message="Loading pull requests..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-6">
        <ErrorState
          error={error}
          onRetry={refetch}
          title="Failed to load pull requests"
        />
      </div>
    );
  }

  const prs = data?.data;
  let filteredPRs = prs?.pullRequests || [];

  if (showDependabotOnly) {
    filteredPRs = filteredPRs.filter(pr => pr.isDependabot);
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <header>
        <h1 className="text-2xl font-bold text-gray-900">Pull Requests</h1>
        <p className="text-gray-600 mt-1">
          Monitor PRs with dependency changes and Dependency Review status
        </p>
        {pullsUrl && (
          <a
            href={pullsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm text-globo-primary hover:underline mt-2"
          >
            Open pull requests on GitHub
            <ExternalLink className="w-4 h-4" />
          </a>
        )}
      </header>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="card p-4">
          <div className="text-2xl font-bold text-gray-900">{prs?.total || 0}</div>
          <div className="text-sm text-gray-600">Dependency PRs</div>
        </div>
        <div className="card p-4">
          <div className="text-2xl font-bold text-globo-primary">{prs?.totalDependabotPRs || 0}</div>
          <div className="text-sm text-gray-600">From Dependabot</div>
        </div>
        <div className="card p-4">
          <div className="text-2xl font-bold text-green-600">
            {filteredPRs.filter(pr => pr.dependencyReview?.conclusion === 'success').length}
          </div>
          <div className="text-sm text-gray-600">Passing Review</div>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-500" />
            <span className="font-medium text-gray-700">Filters:</span>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <label htmlFor="statusFilter" className="text-sm text-gray-600">Status:</label>
            <select
              id="statusFilter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-globo-primary focus:border-globo-primary"
            >
              <option value="all">All</option>
              <option value="open">Open</option>
              <option value="closed">Closed</option>
            </select>
          </div>

          {/* Dependabot Only Toggle */}
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showDependabotOnly}
              onChange={(e) => setShowDependabotOnly(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-globo-primary focus:ring-globo-primary"
            />
            <span className="text-sm text-gray-600">Dependabot only</span>
          </label>

          {/* Results Count */}
          <div className="ml-auto text-sm text-gray-500">
            Showing {filteredPRs.length} pull requests
          </div>
        </div>
      </div>

      {/* Pull Requests List */}
      {filteredPRs.length === 0 ? (
        <EmptyState
          icon={GitPullRequest}
          title="No pull requests found"
          description="No dependency-related pull requests match your filters."
        />
      ) : (
        <div className="space-y-4">
          {filteredPRs.map((pr) => (
            <div key={pr.number} className="card p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                {/* PR Icon */}
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  pr.state === 'open' ? 'bg-green-100' : 'bg-purple-100'
                }`}>
                  <GitPullRequest className={`w-5 h-5 ${
                    pr.state === 'open' ? 'text-green-600' : 'text-purple-600'
                  }`} />
                </div>

                {/* PR Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      {/* Title */}
                      <h3 className="font-semibold text-gray-900 line-clamp-1">
                        {pr.title}
                      </h3>

                      {/* Meta info */}
                      <div className="flex items-center gap-3 mt-1 text-sm text-gray-600">
                        <span>#{pr.number}</span>
                        <span className="flex items-center gap-1">
                          {pr.isDependabot ? (
                            <>
                              <Bot className="w-4 h-4 text-blue-500" />
                              <span className="text-blue-600 font-medium">dependabot</span>
                            </>
                          ) : (
                            pr.author
                          )}
                        </span>
                        <span>opened {formatDate(pr.createdAt)}</span>
                      </div>
                    </div>

                    {/* External Link */}
                    <a
                      href={pr.htmlUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary text-sm"
                    >
                      View PR
                      <ExternalLink className="w-4 h-4 ml-1" />
                    </a>
                  </div>

                  {/* PR Details */}
                  <div className="flex flex-wrap items-center gap-4 mt-4">
                    {/* State Badge */}
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      pr.state === 'open'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-purple-100 text-purple-800'
                    }`}>
                      {pr.state}
                    </span>

                    {/* Files Changed */}
                    {pr.filesChanged && (
                      <span className="flex items-center gap-1 text-sm text-gray-600">
                        <FileCode className="w-4 h-4" />
                        {pr.filesChanged.total} files
                        {pr.filesChanged.packageJson && (
                          <span className="text-blue-600 ml-1">(package.json)</span>
                        )}
                      </span>
                    )}

                    {/* Dependency Review Status */}
                    {pr.dependencyReview && (
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600">Dependency Review:</span>
                        <PRStatusBadge
                          status={pr.dependencyReview.status}
                          conclusion={pr.dependencyReview.conclusion}
                        />
                      </div>
                    )}

                    {/* CodeQL Status */}
                    {pr.codeQLReview && (
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600">CodeQL:</span>
                        <PRStatusBadge
                          status={pr.codeQLReview.status}
                          conclusion={pr.codeQLReview.conclusion}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Exam Tips */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ExamTip domain={3} weight={35}>
          <strong>Dependency Review Action:</strong> Runs on every PR and compares the
          dependency manifest before and after. It blocks PRs that introduce new
          vulnerabilities or prohibited licenses. Configure thresholds in the workflow file.
        </ExamTip>

        <ExamTip domain={3} weight={35}>
          <strong>Dependabot Security Updates:</strong> Automatically creates PRs to fix
          vulnerable dependencies. These PRs are created by <code>dependabot[bot]</code> and
          follow a "Bump X from Y to Z" naming convention. Review carefully before merging.
        </ExamTip>
      </div>
    </div>
  );
}
