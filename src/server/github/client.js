/**
 * GitHub API Client
 *
 * Creates and manages an authenticated Octokit instance for
 * interacting with the GitHub REST API.
 *
 * EXAM TIP (Domain 1): The GitHub REST API is the primary way to
 * programmatically access GHAS data. The GraphQL API can also be
 * used for more complex queries.
 */

import { Octokit } from '@octokit/rest';
import { config } from '../config.js';

/**
 * Creates a new authenticated Octokit instance
 * @returns {Octokit} Configured Octokit client
 */
export function createGitHubClient() {
  if (!config.githubToken) {
    console.warn('Creating GitHub client without authentication token');
  }

  const octokit = new Octokit({
    auth: config.githubToken,

    // User agent identifies this application in GitHub's logs
    userAgent: 'globomantics-ghas-dashboard/1.0.0',

    // Base URL (can be overridden for GHES)
    baseUrl: 'https://api.github.com',

    // Request timeout
    timeZone: 'America/New_York',

    // Log API calls in development
    log: config.isDev ? {
      debug: () => {},
      info: () => {},
      warn: console.warn,
      error: console.error,
    } : undefined,
  });

  return octokit;
}

// =============================================================================
// Singleton Pattern
// =============================================================================
// Reuse the same client instance across requests to benefit from
// connection pooling and rate limit tracking

let clientInstance = null;

/**
 * Gets the shared GitHub client instance
 * @returns {Octokit} Shared Octokit client
 */
export function getGitHubClient() {
  if (!clientInstance) {
    clientInstance = createGitHubClient();
  }
  return clientInstance;
}

/**
 * Resets the client instance (useful for testing or token refresh)
 */
export function resetGitHubClient() {
  clientInstance = null;
}

// =============================================================================
// Rate Limit Helper
// =============================================================================

/**
 * Extracts rate limit info from GitHub API response headers
 * @param {Object} headers - Response headers
 * @returns {Object} Rate limit information
 */
export function extractRateLimit(headers) {
  return {
    remaining: parseInt(headers['x-ratelimit-remaining'], 10),
    limit: parseInt(headers['x-ratelimit-limit'], 10),
    reset: new Date(parseInt(headers['x-ratelimit-reset'], 10) * 1000).toISOString(),
    used: parseInt(headers['x-ratelimit-used'], 10),
  };
}
