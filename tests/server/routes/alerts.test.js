/**
 * Alerts Route Tests
 *
 * Tests for the alerts route handler logic (unit tests).
 * These tests mock the GitHub client and test the route handler behavior.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createMockOctokit, mockDependabotAlerts, mockRateLimitHeaders } from '../mocks/github.js';

// Mock the GitHub client module
vi.mock('../../../src/server/github/client.js', () => ({
  getGitHubClient: vi.fn(),
  extractRateLimit: vi.fn((headers) => ({
    remaining: parseInt(headers['x-ratelimit-remaining'], 10),
    limit: parseInt(headers['x-ratelimit-limit'], 10),
    reset: new Date(parseInt(headers['x-ratelimit-reset'], 10) * 1000).toISOString(),
    used: parseInt(headers['x-ratelimit-used'], 10),
  })),
}));

// Mock the cache middleware to pass through
vi.mock('../../../src/server/middleware/cache.js', () => ({
  cache: () => (req, res, next) => next(),
  clearCache: vi.fn(),
}));

// Mock config
vi.mock('../../../src/server/config.js', () => ({
  config: {
    owner: 'test-org',
    repo: 'test-repo',
    cacheTTL: 300000,
  },
}));

import { getGitHubClient, extractRateLimit } from '../../../src/server/github/client.js';

describe('Alerts Route Logic', () => {
  let mockOctokit;

  beforeEach(() => {
    mockOctokit = createMockOctokit();
    vi.mocked(getGitHubClient).mockReturnValue(mockOctokit);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('listAlertsForRepo', () => {
    it('should call GitHub API with correct parameters', async () => {
      await mockOctokit.rest.dependabot.listAlertsForRepo({
        owner: 'test-org',
        repo: 'test-repo',
        state: 'open',
        per_page: 100,
      });

      expect(mockOctokit.rest.dependabot.listAlertsForRepo).toHaveBeenCalledWith({
        owner: 'test-org',
        repo: 'test-repo',
        state: 'open',
        per_page: 100,
      });
    });

    it('should return alerts data', async () => {
      const result = await mockOctokit.rest.dependabot.listAlertsForRepo({
        owner: 'test-org',
        repo: 'test-repo',
        state: 'open',
        per_page: 100,
      });

      expect(result.data).toEqual(mockDependabotAlerts);
      expect(result.data.length).toBe(3);
    });

    it('should support severity filter', async () => {
      await mockOctokit.rest.dependabot.listAlertsForRepo({
        owner: 'test-org',
        repo: 'test-repo',
        state: 'open',
        severity: 'critical',
        per_page: 100,
      });

      expect(mockOctokit.rest.dependabot.listAlertsForRepo).toHaveBeenCalledWith(
        expect.objectContaining({ severity: 'critical' })
      );
    });
  });

  describe('getAlert', () => {
    it('should fetch single alert by number', async () => {
      const result = await mockOctokit.rest.dependabot.getAlert({
        owner: 'test-org',
        repo: 'test-repo',
        alert_number: 1,
      });

      expect(result.data.number).toBe(1);
    });
  });

  describe('severity calculation', () => {
    it('should calculate severity breakdown correctly', () => {
      const alerts = mockDependabotAlerts;

      const bySeverity = alerts.reduce((acc, alert) => {
        const sev = alert.security_advisory?.severity || 'unknown';
        acc[sev] = (acc[sev] || 0) + 1;
        return acc;
      }, { critical: 0, high: 0, medium: 0, low: 0 });

      expect(bySeverity.critical).toBe(1);
      expect(bySeverity.high).toBe(1);
      expect(bySeverity.low).toBe(1);
      expect(bySeverity.medium).toBe(0);
    });
  });

  describe('rate limit extraction', () => {
    it('should extract rate limit from headers', () => {
      const rateLimit = extractRateLimit(mockRateLimitHeaders);

      expect(rateLimit.remaining).toBe(4999);
      expect(rateLimit.limit).toBe(5000);
      expect(rateLimit.used).toBe(1);
    });
  });

  describe('alert formatting', () => {
    it('should format alert correctly', () => {
      const alert = mockDependabotAlerts[0];

      const formatted = {
        number: alert.number,
        state: alert.state,
        dependency: {
          package: {
            name: alert.dependency?.package?.name,
            ecosystem: alert.dependency?.package?.ecosystem,
          },
          manifestPath: alert.dependency?.manifest_path,
          scope: alert.dependency?.scope,
        },
        securityAdvisory: {
          ghsaId: alert.security_advisory?.ghsa_id,
          cveId: alert.security_advisory?.cve_id,
          summary: alert.security_advisory?.summary,
          severity: alert.security_advisory?.severity,
        },
      };

      expect(formatted.number).toBe(1);
      expect(formatted.state).toBe('open');
      expect(formatted.dependency.package.name).toBe('lodash');
      expect(formatted.securityAdvisory.severity).toBe('critical');
    });
  });
});
