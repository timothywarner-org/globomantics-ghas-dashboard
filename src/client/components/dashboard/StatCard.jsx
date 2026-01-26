/**
 * Stat Card Component
 *
 * Displays a single statistic with icon and optional subtitle.
 */

import {
  Package,
  AlertTriangle,
  ShieldAlert,
  GitPullRequest,
  CheckCircle,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';

const iconMap = {
  package: Package,
  'alert-triangle': AlertTriangle,
  'shield-alert': ShieldAlert,
  'git-pull-request': GitPullRequest,
  'check-circle': CheckCircle,
  'trending-up': TrendingUp,
  'trending-down': TrendingDown,
};

const variantStyles = {
  default: {
    card: 'bg-white border-gray-200',
    icon: 'text-gray-500 bg-gray-100',
    value: 'text-gray-900',
  },
  success: {
    card: 'bg-green-50 border-green-200',
    icon: 'text-green-600 bg-green-100',
    value: 'text-green-900',
  },
  warning: {
    card: 'bg-yellow-50 border-yellow-200',
    icon: 'text-yellow-600 bg-yellow-100',
    value: 'text-yellow-900',
  },
  danger: {
    card: 'bg-red-50 border-red-200',
    icon: 'text-red-600 bg-red-100',
    value: 'text-red-900',
  },
  info: {
    card: 'bg-blue-50 border-blue-200',
    icon: 'text-blue-600 bg-blue-100',
    value: 'text-blue-900',
  },
};

export function StatCard({
  title,
  value,
  subtitle,
  icon = 'package',
  variant = 'default',
  trend,
  href,
  onClick,
}) {
  const Icon = iconMap[icon] || Package;
  const styles = variantStyles[variant] || variantStyles.default;

  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : null;

  const cardClasses = `p-6 rounded-lg border-2 ${styles.card} ${
    href || onClick ? 'cursor-pointer hover:shadow-md transition-shadow' : ''
  }`;

  const content = (
    <div className="flex items-start justify-between">
      <div className="flex-1">
        <p className="text-sm font-medium text-gray-600">{title}</p>
        <p className={`text-3xl font-bold mt-1 ${styles.value}`}>{value}</p>
        {subtitle && (
          <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
            {TrendIcon && <TrendIcon className="w-4 h-4" />}
            {subtitle}
          </p>
        )}
      </div>
      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${styles.icon}`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
  );

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cardClasses}
      >
        {content}
      </a>
    );
  }

  return (
    <div className={cardClasses} onClick={onClick}>
      {content}
    </div>
  );
}
