/**
 * Severity Badge Component
 *
 * Displays a severity indicator with colorblind-friendly design.
 * Uses icons and patterns in addition to colors.
 */

import { AlertTriangle, AlertCircle, Info, ChevronDown } from 'lucide-react';

const severityConfig = {
  critical: {
    icon: AlertTriangle,
    className: 'bg-red-100 text-red-800 border-red-300',
    label: 'Critical',
    pattern: '!!!', // Visual pattern for colorblind users
  },
  high: {
    icon: AlertCircle,
    className: 'bg-orange-100 text-orange-800 border-orange-300',
    label: 'High',
    pattern: '!!',
  },
  medium: {
    icon: Info,
    className: 'bg-amber-100 text-amber-800 border-amber-300',
    label: 'Medium',
    pattern: '!',
  },
  low: {
    icon: ChevronDown,
    className: 'bg-blue-100 text-blue-800 border-blue-300',
    label: 'Low',
    pattern: '-',
  },
  unknown: {
    icon: Info,
    className: 'bg-gray-100 text-gray-800 border-gray-300',
    label: 'Unknown',
    pattern: '?',
  },
};

export function SeverityBadge({ severity, showIcon = true, showLabel = true, size = 'default' }) {
  const config = severityConfig[severity?.toLowerCase()] || severityConfig.unknown;
  const Icon = config.icon;

  const sizeClasses = {
    small: 'px-2 py-0.5 text-xs',
    default: 'px-2.5 py-1 text-sm',
    large: 'px-3 py-1.5 text-base',
  };

  const iconSizes = {
    small: 'w-3 h-3',
    default: 'w-4 h-4',
    large: 'w-5 h-5',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full border ${config.className} ${sizeClasses[size]}`}
      title={`Severity: ${config.label}`}
    >
      {showIcon && <Icon className={iconSizes[size]} />}
      {showLabel && <span>{config.label}</span>}
    </span>
  );
}
