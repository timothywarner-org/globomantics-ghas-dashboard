/**
 * Alerts Timeline Component
 *
 * Displays recent alerts in a timeline format.
 */

import { Clock, ExternalLink } from 'lucide-react';
import { SeverityBadge } from '../shared/SeverityBadge';

function formatDate(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

export function AlertsTimeline({ alerts = [] }) {
  if (!alerts || alerts.length === 0) {
    return (
      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Recent Alerts</h3>
        <div className="text-center py-8 text-gray-500">
          <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p>No recent alerts</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card p-6">
      <h3 className="font-semibold text-gray-900 mb-4">Recent Alerts</h3>

      <div className="space-y-4">
        {alerts.map((alert, index) => (
          <div
            key={alert.number}
            className={`relative pl-6 ${index < alerts.length - 1 ? 'pb-4 border-l-2 border-gray-200' : ''}`}
          >
            {/* Timeline dot */}
            <div className="absolute left-0 top-0 w-3 h-3 bg-white border-2 border-gray-300 rounded-full -translate-x-[5px]" />

            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                {/* Package name and severity */}
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-sm font-medium text-gray-900 truncate">
                    {alert.dependency?.package?.name}
                  </span>
                  <SeverityBadge
                    severity={alert.securityAdvisory?.severity}
                    size="small"
                    showLabel={false}
                  />
                </div>

                {/* Advisory summary */}
                <p className="text-sm text-gray-600 line-clamp-2">
                  {alert.securityAdvisory?.summary}
                </p>

                {/* Date and link */}
                <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDate(alert.createdAt)}
                  </span>

                  <a
                    href={alert.htmlUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-globo-primary hover:underline"
                  >
                    View alert
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
