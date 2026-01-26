/**
 * Empty State Component
 *
 * Displays when no data is available.
 */

import { Inbox } from 'lucide-react';

export function EmptyState({
  icon: Icon = Inbox,
  title = 'No data found',
  description = 'There is no data to display at this time.',
  action,
}) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center">
      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-gray-400" />
      </div>

      <h3 className="text-lg font-semibold text-gray-900 mb-1">
        {title}
      </h3>

      <p className="text-gray-600 max-w-sm mb-4">
        {description}
      </p>

      {action}
    </div>
  );
}
