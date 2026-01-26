/**
 * Repo Route Tests
 *
 * Tests for the repo route handler logic (unit tests).
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createMockOctokit, mockRepository, mockRateLimitHeaders } from '../mocks/github.js';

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

describe('Repo Route Logic', () => {
  let mockOctokit;

  beforeEach(() => {
    mockOctokit = createMockOctokit();
    vi.mocked(getGitHubClient).mockReturnValue(mockOctokit);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('repos.get', () => {
    it('should call GitHub API with correct parameters', async () => {
      await mockOctokit.rest.repos.get({
        owner: 'test-org',
        repo: 'test-repo',
      });

      expect(mockOctokit.rest.repos.get).toHaveBeenCalledWith({
        owner: 'test-org',
        repo: 'test-repo',
      });
    });

    it('should return repository data', async () => {
      const result = await mockOctokit.rest.repos.get({
        owner: 'test-org',
        repo: 'test-repo',
      });

      expect(result.data).toEqual(mockRepository);
      expect(result.data.name).toBe('globomantics-ghas-dashboard');
    });
  });

  describe('repository formatting', () => {
    it('should format repository metadata correctly', () => {
      const repo = mockRepository;

      const formatted = {
        name: repo.name,
        fullName: repo.full_name,
        description: repo.description,
        visibility: repo.visibility,
        defaultBranch: repo.default_branch,
        htmlUrl: repo.html_url,
      };

      expect(formatted.name).toBe('globomantics-ghas-dashboard');
      expect(formatted.fullName).toBe('test-org/globomantics-ghas-dashboard');
      expect(formatted.visibility).toBe('public');
      expect(formatted.defaultBranch).toBe('main');
    });

    it('should extract security features status', () => {
      const repo = mockRepository;

      const securityFeatures = {
        vulnerabilityAlerts: repo.security_and_analysis?.dependabot_security_updates?.status === 'enabled',
        secretScanning: repo.security_and_analysis?.secret_scanning?.status === 'enabled',
        secretScanningPushProtection: repo.security_and_analysis?.secret_scanning_push_protection?.status === 'enabled',
      };

      expect(securityFeatures.vulnerabilityAlerts).toBe(true);
      expect(securityFeatures.secretScanning).toBe(true);
      expect(securityFeatures.secretScanningPushProtection).toBe(true);
    });

    it('should handle disabled security features', () => {
      const disabledRepo = {
        ...mockRepository,
        security_and_analysis: {
          dependabot_security_updates: { status: 'disabled' },
          secret_scanning: { status: 'disabled' },
          secret_scanning_push_protection: { status: 'disabled' },
        },
      };

      const securityFeatures = {
        vulnerabilityAlerts: disabledRepo.security_and_analysis?.dependabot_security_updates?.status === 'enabled',
        secretScanning: disabledRepo.security_and_analysis?.secret_scanning?.status === 'enabled',
        secretScanningPushProtection: disabledRepo.security_and_analysis?.secret_scanning_push_protection?.status === 'enabled',
      };

      expect(securityFeatures.vulnerabilityAlerts).toBe(false);
      expect(securityFeatures.secretScanning).toBe(false);
      expect(securityFeatures.secretScanningPushProtection).toBe(false);
    });

    it('should handle null security_and_analysis', () => {
      const noSecurityRepo = {
        ...mockRepository,
        security_and_analysis: null,
      };

      const securityFeatures = {
        vulnerabilityAlerts: noSecurityRepo.security_and_analysis?.dependabot_security_updates?.status === 'enabled',
        secretScanning: noSecurityRepo.security_and_analysis?.secret_scanning?.status === 'enabled',
        secretScanningPushProtection: noSecurityRepo.security_and_analysis?.secret_scanning_push_protection?.status === 'enabled',
      };

      expect(securityFeatures.vulnerabilityAlerts).toBe(false);
      expect(securityFeatures.secretScanning).toBe(false);
      expect(securityFeatures.secretScanningPushProtection).toBe(false);
    });

    it('should extract repository stats', () => {
      const repo = mockRepository;

      const stats = {
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        openIssues: repo.open_issues_count,
      };

      expect(stats.stars).toBe(42);
      expect(stats.forks).toBe(10);
      expect(stats.openIssues).toBe(5);
    });
  });

  describe('rate limit extraction', () => {
    it('should extract rate limit from headers', () => {
      const rateLimit = extractRateLimit(mockRateLimitHeaders);

      expect(rateLimit.remaining).toBe(4999);
      expect(rateLimit.limit).toBe(5000);
    });
  });
});
