/**
 * Server Configuration
 *
 * Centralizes all environment-based configuration.
 * Uses dotenv to load from .env file in development.
 */

import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

export const config = {
  // ==========================================================================
  // Server Settings
  // ==========================================================================
  port: parseInt(process.env.PORT, 10) || 3001,
  isDev: process.env.NODE_ENV !== 'production',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',

  // ==========================================================================
  // GitHub Configuration
  // ==========================================================================
  // DOGFOODING: Default to monitoring THIS repository
  // This creates the self-referential demo where the app shows its own alerts
  githubToken: process.env.GITHUB_TOKEN,
  owner: process.env.GITHUB_OWNER || 'timothywarner-org',
  repo: process.env.GITHUB_REPO || 'globomantics-ghas-dashboard',

  // ==========================================================================
  // Cache Settings
  // ==========================================================================
  // EXAM TIP: Caching reduces API calls and improves performance,
  // but stale data can hide new vulnerabilities. Balance is key.
  cacheTTL: parseInt(process.env.CACHE_TTL, 10) || 300000, // 5 minutes default

  // ==========================================================================
  // Required GitHub Token Scopes
  // ==========================================================================
  // For full functionality, the token needs:
  //   - repo (for private repo access)
  //   - read:packages (for package metadata)
  //   - security_events (for Dependabot alerts)
  //
  // For PUBLIC repos, security_events is not required to READ alerts,
  // but is needed for write operations.
};

// =============================================================================
// Configuration Validation
// =============================================================================

export function validateConfig() {
  const errors = [];

  if (!config.githubToken) {
    errors.push('GITHUB_TOKEN is not set');
  }

  if (!config.owner) {
    errors.push('GITHUB_OWNER is not set');
  }

  if (!config.repo) {
    errors.push('GITHUB_REPO is not set');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
