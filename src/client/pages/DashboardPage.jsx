/**
 * Dashboard Page
 *
 * Main overview page showing key security metrics.
 */

import { useAlerts } from '../hooks/useAlerts';
import { useDependencies } from '../hooks/useDependencies';
import { usePullRequests } from '../hooks/usePullRequests';
import { useRepo } from '../hooks/useRepo';
import { StatCard } from '../components/dashboard/StatCard';
import { SeverityChart } from '../components/dashboard/SeverityChart';
import { RiskScore } from '../components/dashboard/RiskScore';
import { AlertsTimeline } from '../components/dashboard/AlertsTimeline';
import { LoadingSpinner } from '../components/shared/LoadingSpinner';
import { ErrorState } from '../components/shared/ErrorState';
import { ExamTip } from '../components/shared/ExamTip';
import { ExternalLink } from 'lucide-react';

export function DashboardPage() {
  const alertsQuery = useAlerts();
  const depsQuery = useDependencies();
  const prsQuery = usePullRequests({ status: 'open' });
  const repoQuery = useRepo();

  const isLoading = alertsQuery.isLoading || depsQuery.isLoading || prsQuery.isLoading;
  const error = alertsQuery.error || depsQuery.error || prsQuery.error;

  const handleRetry = () => {
    alertsQuery.refetch();
    depsQuery.refetch();
    prsQuery.refetch();
  };

  if (isLoading) {
    return (
      <div className="py-12">
        <LoadingSpinner message="Fetching security data from GitHub..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-6">
        <ErrorState
          error={error}
          onRetry={handleRetry}
          title="Failed to load dashboard data"
        />
      </div>
    );
  }

  const alerts = alertsQuery.data?.data;
  const deps = depsQuery.data?.data;
  const prs = prsQuery.data?.data;
  const repo = repoQuery.data?.data;
  const repoUrl = repo?.htmlUrl;
  const repoName = repo?.fullName || 'Configured repository';
  const dependabotAlertsUrl = repoUrl ? `${repoUrl}/security/dependabot` : null;
  const dependencyGraphUrl = repoUrl ? `${repoUrl}/network/dependencies` : null;
  const pullsUrl = repoUrl ? `${repoUrl}/pulls` : null;
  const dependabotPullsUrl = repoUrl
    ? `${repoUrl}/pulls?q=is%3Apr+author%3Aapp%2Fdependabot`
    : null;

  const dependabotPRs = prs?.pullRequests?.filter(pr => pr.isDependabot) || [];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <header>
        <h1 className="text-2xl font-bold text-gray-900">Security Dashboard</h1>
        <p className="text-gray-600 mt-1">
          Real-time GHAS data for{' '}
          {repoUrl ? (
            <a
              href={repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono bg-gray-100 px-2 py-0.5 rounded text-sm text-globo-primary hover:underline"
            >
              {repoName}
              <ExternalLink className="w-3 h-3" />
            </a>
          ) : (
            <code className="font-mono bg-gray-100 px-2 py-0.5 rounded text-sm">
              {repoName}
            </code>
          )}
        </p>
      </header>

      {/* Dogfooding Notice */}
      <div className="bg-gradient-to-r from-globo-primary to-globo-secondary text-white p-4 rounded-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center text-xl">
            🐕
          </div>
          <div>
            <h3 className="font-semibold">Dogfooding Mode Active</h3>
            <p className="text-sm text-blue-100">
              This dashboard displays its own security data - a self-referential demo of GHAS features.
            </p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Dependencies"
          value={deps?.total?.toLocaleString() || 0}
          subtitle={`${deps?.direct || 0} direct, ${deps?.transitive || 0} transitive`}
          icon="package"
          href={dependencyGraphUrl}
        />
        <StatCard
          title="Vulnerable Dependencies"
          value={deps?.vulnerable || 0}
          subtitle={`${deps?.vulnerableDirect || 0} direct, ${deps?.vulnerableTransitive || 0} transitive`}
          variant={deps?.vulnerable > 0 ? 'warning' : 'success'}
          icon="alert-triangle"
          href={dependabotAlertsUrl}
        />
        <StatCard
          title="Open Alerts"
          value={alerts?.total || 0}
          subtitle={`${alerts?.bySeverity?.critical || 0} critical, ${alerts?.bySeverity?.high || 0} high`}
          variant={alerts?.bySeverity?.critical > 0 ? 'danger' : alerts?.total > 0 ? 'warning' : 'success'}
          icon="shield-alert"
          href={dependabotAlertsUrl}
        />
        <StatCard
          title="Dependabot PRs"
          value={dependabotPRs.length}
          subtitle="Automated security updates"
          variant="info"
          icon="git-pull-request"
          href={dependabotPullsUrl || pullsUrl}
        />
      </div>

      {/* Risk Score and Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <RiskScore alerts={alerts} />
        <SeverityChart data={alerts?.bySeverity} />
        <AlertsTimeline alerts={alerts?.alerts?.slice(0, 5)} />
      </div>

      {/* Exam Tips */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ExamTip domain={3} weight={35}>
          <strong>The Dependency Graph</strong> is the foundation for Dependabot alerts and
          Dependency Review. It tracks both direct dependencies (in package.json) and
          transitive dependencies (in package-lock.json). Understanding this hierarchy is
          critical for the GH-500 exam.
        </ExamTip>

        <ExamTip domain={3} weight={35}>
          <strong>Transitive vulnerabilities</strong> are often more dangerous because they're
          harder to spot. A vulnerability in lodash affects hundreds of npm packages. Always
          check the full dependency tree, not just your direct dependencies.
        </ExamTip>
      </div>

      {/* Cache Info */}
      {alertsQuery.data?.meta?.cached && (
        <p className="text-xs text-gray-500 text-center">
          Data cached at {new Date(alertsQuery.data.meta.cachedAt).toLocaleTimeString()}.
          Click Refresh to fetch latest data.
        </p>
      )}
    </div>
  );
}
