/**
 * Error State Component
 *
 * Displays error information with retry option.
 */

import { AlertCircle, RefreshCw, ExternalLink } from 'lucide-react';
import { getErrorMessage } from '../../lib/api/client';

export function ErrorState({ error, onRetry, title = 'Error loading data' }) {
  const message = getErrorMessage(error);

  // Determine if we should show a documentation link
  const showDocsLink = error?.code === 'GHAS_NOT_ENABLED' || error?.code === 'UNAUTHORIZED';

  const docsUrl = error?.code === 'GHAS_NOT_ENABLED'
    ? 'https://docs.github.com/en/code-security/dependabot/dependabot-alerts/about-dependabot-alerts'
    : 'https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/creating-a-personal-access-token';

  return (
    <div className="bg-red-50 border border-red-200 rounded-lg p-6">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0">
          <AlertCircle className="w-6 h-6 text-red-600" />
        </div>

        <div className="flex-1">
          <h3 className="text-lg font-semibold text-red-800 mb-1">
            {title}
          </h3>

          <p className="text-red-700 mb-4">
            {message}
          </p>

          <div className="flex flex-wrap gap-3">
            {onRetry && (
              <button
                onClick={onRetry}
                className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                Try Again
              </button>
            )}

            {showDocsLink && (
              <a
                href={docsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-white text-red-700 border border-red-300 font-medium rounded-lg hover:bg-red-50 transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                View Documentation
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
