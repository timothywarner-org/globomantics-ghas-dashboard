/**
 * Exam Tip Component
 *
 * Displays GH-500 exam-relevant tips and information.
 */

import { Lightbulb, BookOpen } from 'lucide-react';

export function ExamTip({ domain, weight, children, title = 'EXAM TIP' }) {
  return (
    <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg">
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0">
          <Lightbulb className="w-5 h-5 text-blue-600 mt-0.5" />
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold text-blue-800">{title}</span>
            {domain && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-200 text-blue-800 text-xs font-medium rounded">
                <BookOpen className="w-3 h-3" />
                Domain {domain}
                {weight && ` (${weight}%)`}
              </span>
            )}
          </div>

          <div className="text-blue-700 text-sm">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
