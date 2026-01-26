/**
 * Dependencies Page
 *
 * Displays all dependencies with vulnerability information.
 */

import { useState } from 'react';
import { Package, ExternalLink, Filter, AlertTriangle } from 'lucide-react';
import { useDependencies } from '../hooks/useDependencies';
import { useRepo } from '../hooks/useRepo';
import { LoadingSpinner } from '../components/shared/LoadingSpinner';
import { ErrorState } from '../components/shared/ErrorState';
import { EmptyState } from '../components/shared/EmptyState';
import { SeverityBadge } from '../components/shared/SeverityBadge';
import { ExamTip } from '../components/shared/ExamTip';

export function DependenciesPage() {
  const [typeFilter, setTypeFilter] = useState('all');
  const [showVulnerableOnly, setShowVulnerableOnly] = useState(false);

  const { data, isLoading, error, refetch } = useDependencies({ type: typeFilter });
  const repoQuery = useRepo();
  const repo = repoQuery.data?.data;
  const repoUrl = repo?.htmlUrl;
  const dependencyGraphUrl = repoUrl ? `${repoUrl}/network/dependencies` : null;
  const dependabotAlertsUrl = repoUrl ? `${repoUrl}/security/dependabot` : null;

  if (isLoading) {
    return (
      <div className="py-12">
        <LoadingSpinner message="Loading dependencies..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-6">
        <ErrorState
          error={error}
          onRetry={refetch}
          title="Failed to load dependencies"
        />
      </div>
    );
  }

  const deps = data?.data;
  let filteredDeps = deps?.dependencies || [];

  if (showVulnerableOnly) {
    filteredDeps = filteredDeps.filter(d => d.isVulnerable);
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <header>
        <h1 className="text-2xl font-bold text-gray-900">Dependencies</h1>
        <p className="text-gray-600 mt-1">
          Analyze direct and transitive dependencies with vulnerability correlation
        </p>
        <div className="flex flex-wrap items-center gap-3 mt-2 text-sm">
          {dependencyGraphUrl && (
            <a
              href={dependencyGraphUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-globo-primary hover:underline"
            >
              View dependency graph
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
          {dependabotAlertsUrl && (
            <a
              href={dependabotAlertsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-globo-primary hover:underline"
            >
              View Dependabot alerts
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>
      </header>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="text-2xl font-bold text-gray-900">{deps?.total?.toLocaleString()}</div>
          <div className="text-sm text-gray-600">Total Dependencies</div>
        </div>
        <div className="card p-4">
          <div className="text-2xl font-bold text-globo-primary">{deps?.direct}</div>
          <div className="text-sm text-gray-600">Direct</div>
        </div>
        <div className="card p-4">
          <div className="text-2xl font-bold text-gray-600">{deps?.transitive}</div>
          <div className="text-sm text-gray-600">Transitive</div>
        </div>
        <div className="card p-4 bg-red-50">
          <div className="text-2xl font-bold text-red-600">{deps?.vulnerable}</div>
          <div className="text-sm text-red-600">Vulnerable</div>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-500" />
            <span className="font-medium text-gray-700">Filters:</span>
          </div>

          {/* Type Filter */}
          <div className="flex items-center gap-2">
            <label htmlFor="typeFilter" className="text-sm text-gray-600">Type:</label>
            <select
              id="typeFilter"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-globo-primary focus:border-globo-primary"
            >
              <option value="all">All ({deps?.total})</option>
              <option value="direct">Direct ({deps?.direct})</option>
              <option value="transitive">Transitive ({deps?.transitive})</option>
            </select>
          </div>

          {/* Vulnerable Only Toggle */}
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showVulnerableOnly}
              onChange={(e) => setShowVulnerableOnly(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-globo-primary focus:ring-globo-primary"
            />
            <span className="text-sm text-gray-600">Vulnerable only</span>
          </label>

          {/* Results Count */}
          <div className="ml-auto text-sm text-gray-500">
            Showing {filteredDeps.length} of {deps?.dependencies?.length || 0} dependencies
          </div>
        </div>
      </div>

      {/* Dependencies Table */}
      {filteredDeps.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No dependencies found"
          description={showVulnerableOnly ? "No vulnerable dependencies match your filters." : "No dependencies match your filters."}
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Package</th>
                  <th>Version</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Alerts</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredDeps.map((dep) => (
                  <tr key={`${dep.name}-${dep.type}`} className={dep.isVulnerable ? 'bg-red-50' : ''}>
                    {/* Package Name */}
                    <td>
                      <div className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-gray-400" />
                        <span className="font-mono font-medium">{dep.name}</span>
                        {dep.isDev && (
                          <span className="px-1.5 py-0.5 bg-gray-100 text-gray-600 text-xs rounded">
                            dev
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Version */}
                    <td>
                      <span className="font-mono text-gray-600">{dep.version}</span>
                    </td>

                    {/* Type */}
                    <td>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        dep.type === 'direct'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {dep.type}
                      </span>
                    </td>

                    {/* Status */}
                    <td>
                      {dep.isVulnerable ? (
                        <div className="flex items-center gap-1.5 text-red-600">
                          <AlertTriangle className="w-4 h-4" />
                          <span className="font-medium">Vulnerable</span>
                        </div>
                      ) : (
                        <span className="text-green-600">Secure</span>
                      )}
                    </td>

                    {/* Alerts */}
                    <td>
                      {dep.isVulnerable && dep.alerts?.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {dep.alerts.slice(0, 2).map((alert) => (
                            <SeverityBadge
                              key={alert.ghsaId}
                              severity={alert.severity}
                              size="small"
                              showLabel={false}
                            />
                          ))}
                          {dep.alerts.length > 2 && (
                            <span className="text-xs text-gray-500">
                              +{dep.alerts.length - 2} more
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td>
                      <a
                        href={`https://www.npmjs.com/package/${dep.name}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-globo-primary hover:underline text-sm"
                      >
                        npm
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Exam Tip */}
      <ExamTip domain={3} weight={35}>
        <strong>Direct vs. Transitive Vulnerabilities:</strong> Direct dependencies are listed
        in your package.json and are easy to update. Transitive dependencies are pulled in by
        your direct dependencies and may require updating the parent package to fix. Use{' '}
        <code className="bg-blue-100 px-1 rounded">npm ls [package]</code> to trace the dependency tree.
      </ExamTip>
    </div>
  );
}
