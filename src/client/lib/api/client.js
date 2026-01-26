/**
 * API Client
 *
 * Provides a simple fetch wrapper for API calls with error handling.
 */

// In development, Vite proxies /api to the backend
// In production, both are served from the same origin
const API_BASE = import.meta.env.DEV ? '' : '';

/**
 * Makes an API request and returns the JSON response
 * @param {string} endpoint - API endpoint (e.g., '/api/alerts')
 * @param {Object} options - Fetch options
 * @returns {Promise<Object>} Parsed JSON response
 * @throws {APIError} On non-200 responses
 */
export async function fetchAPI(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;

  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  // Parse response body
  let body;
  try {
    body = await response.json();
  } catch {
    body = { error: 'PARSE_ERROR', message: 'Failed to parse response' };
  }

  // Throw on non-200 responses
  if (!response.ok) {
    throw new APIError(
      body.message || `Request failed with status ${response.status}`,
      response.status,
      body.error
    );
  }

  return body;
}

/**
 * Custom error class for API errors
 */
export class APIError extends Error {
  constructor(message, status, code) {
    super(message);
    this.name = 'APIError';
    this.status = status;
    this.code = code;
  }
}

/**
 * Gets a user-friendly error message based on error code
 * @param {APIError|Error} error - The error
 * @returns {string} User-friendly message
 */
export function getErrorMessage(error) {
  if (error instanceof APIError) {
    switch (error.code) {
      case 'RATE_LIMITED':
        return 'GitHub API rate limit exceeded. Please wait a few minutes and try again.';
      case 'GHAS_NOT_ENABLED':
        return 'GitHub Advanced Security is not enabled for this repository. Enable it in repository settings or use a public repository.';
      case 'UNAUTHORIZED':
        return 'Authentication failed. Please check your GitHub token configuration.';
      case 'NOT_FOUND':
        return 'The requested resource was not found. Check that the repository exists and you have access.';
      default:
        return error.message;
    }
  }

  if (error.message === 'Failed to fetch') {
    return 'Unable to connect to the server. Please check if the backend is running.';
  }

  return error.message || 'An unexpected error occurred.';
}
