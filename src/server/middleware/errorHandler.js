/**
 * Global Error Handler
 *
 * Catches all errors thrown in route handlers and returns
 * consistent error responses.
 *
 * EXAM TIP (Domain 5): Proper error handling is a security best practice.
 * Never expose stack traces or internal details in production.
 */

export function errorHandler(err, req, res, next) {
  // Log the error for debugging (but not in production logs)
  if (process.env.NODE_ENV !== 'production') {
    console.error('Error:', err);
  }

  // ==========================================================================
  // GitHub API Errors
  // ==========================================================================
  if (err.status && err.message) {
    // Rate limiting
    if (err.status === 403 && err.message.includes('rate limit')) {
      return res.status(429).json({
        error: 'RATE_LIMITED',
        message: 'GitHub API rate limit exceeded. Please try again later.',
        retryAfter: err.response?.headers?.['retry-after'] || 60,
        docs: 'https://docs.github.com/en/rest/overview/resources-in-the-rest-api#rate-limiting',
      });
    }

    // GHAS not enabled
    if (err.status === 403 && (
      err.message.includes('security') ||
      err.message.includes('Dependabot alerts')
    )) {
      return res.status(403).json({
        error: 'GHAS_NOT_ENABLED',
        message: 'Dependabot alerts require GitHub Advanced Security to be enabled, or the repository must be public.',
        docs: 'https://docs.github.com/en/code-security/dependabot/dependabot-alerts/about-dependabot-alerts',
      });
    }

    // Authentication errors
    if (err.status === 401) {
      return res.status(401).json({
        error: 'UNAUTHORIZED',
        message: 'Invalid or missing GitHub token. Check your GITHUB_TOKEN environment variable.',
        docs: 'https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/creating-a-personal-access-token',
      });
    }

    // Not found
    if (err.status === 404) {
      return res.status(404).json({
        error: 'NOT_FOUND',
        message: `Resource not found: ${err.message}`,
      });
    }

    // Generic GitHub API error
    return res.status(err.status).json({
      error: err.name || 'GitHubAPIError',
      message: err.message,
      documentation: err.documentation_url,
    });
  }

  // ==========================================================================
  // Validation Errors
  // ==========================================================================
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: err.message,
      details: err.details,
    });
  }

  // ==========================================================================
  // File System Errors
  // ==========================================================================
  if (err.code === 'ENOENT') {
    return res.status(404).json({
      error: 'FILE_NOT_FOUND',
      message: 'Required file not found. Make sure package.json exists.',
    });
  }

  // ==========================================================================
  // Default Error
  // ==========================================================================
  res.status(500).json({
    error: 'INTERNAL_ERROR',
    message: 'An unexpected error occurred. Please try again later.',
    // Only include stack trace in development
    ...(process.env.NODE_ENV !== 'production' && {
      stack: err.stack,
      details: err.message,
    }),
  });
}
