/**
 * Risk Score Component
 *
 * Calculates and displays an overall risk score based on alert severity.
 */

import { Shield, ShieldAlert, ShieldCheck, ShieldX } from 'lucide-react';

/**
 * Calculates risk score from alerts
 * Formula: (critical * 10) + (high * 5) + (medium * 2) + (low * 1)
 */
function calculateRiskScore(bySeverity) {
  if (!bySeverity) return 0;

  const score =
    (bySeverity.critical || 0) * 10 +
    (bySeverity.high || 0) * 5 +
    (bySeverity.medium || 0) * 2 +
    (bySeverity.low || 0) * 1;

  return score;
}

function getRiskLevel(score) {
  if (score === 0) return { level: 'Secure', color: 'green', Icon: ShieldCheck };
  if (score <= 10) return { level: 'Low Risk', color: 'blue', Icon: Shield };
  if (score <= 30) return { level: 'Medium Risk', color: 'yellow', Icon: ShieldAlert };
  if (score <= 60) return { level: 'High Risk', color: 'orange', Icon: ShieldAlert };
  return { level: 'Critical Risk', color: 'red', Icon: ShieldX };
}

const colorClasses = {
  green: {
    bg: 'bg-green-100',
    text: 'text-green-800',
    icon: 'text-green-600',
    progress: 'bg-green-500',
  },
  blue: {
    bg: 'bg-blue-100',
    text: 'text-blue-800',
    icon: 'text-blue-600',
    progress: 'bg-blue-500',
  },
  yellow: {
    bg: 'bg-yellow-100',
    text: 'text-yellow-800',
    icon: 'text-yellow-600',
    progress: 'bg-yellow-500',
  },
  orange: {
    bg: 'bg-orange-100',
    text: 'text-orange-800',
    icon: 'text-orange-600',
    progress: 'bg-orange-500',
  },
  red: {
    bg: 'bg-red-100',
    text: 'text-red-800',
    icon: 'text-red-600',
    progress: 'bg-red-500',
  },
};

export function RiskScore({ alerts }) {
  const score = calculateRiskScore(alerts?.bySeverity);
  const { level, color, Icon } = getRiskLevel(score);
  const classes = colorClasses[color];

  // Normalize score for progress bar (max 100)
  const progressPercent = Math.min((score / 100) * 100, 100);

  return (
    <div className="card p-6">
      <h3 className="font-semibold text-gray-900 mb-4">Security Risk Score</h3>

      <div className="flex items-center gap-6">
        {/* Score Display */}
        <div className={`w-24 h-24 rounded-full ${classes.bg} flex items-center justify-center`}>
          <div className="text-center">
            <div className={`text-3xl font-bold ${classes.text}`}>{score}</div>
            <div className={`text-xs ${classes.text}`}>points</div>
          </div>
        </div>

        {/* Level and Details */}
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Icon className={`w-6 h-6 ${classes.icon}`} />
            <span className={`text-lg font-semibold ${classes.text}`}>{level}</span>
          </div>

          {/* Progress Bar */}
          <div className="h-3 bg-gray-200 rounded-full overflow-hidden mb-3">
            <div
              className={`h-full ${classes.progress} transition-all duration-500`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Score Breakdown */}
          <div className="text-sm text-gray-600">
            <p>
              {alerts?.bySeverity?.critical || 0} critical ×10 +{' '}
              {alerts?.bySeverity?.high || 0} high ×5 +{' '}
              {alerts?.bySeverity?.medium || 0} medium ×2 +{' '}
              {alerts?.bySeverity?.low || 0} low ×1
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
