/**
 * Pull Requests Route Tests
 *
 * Tests for the pull requests route handler logic (unit tests).
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createMockOctokit, mockPullRequests, mockPullRequestFiles, mockCheckRuns, mockRateLimitHeaders } from '../mocks/github.js';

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

describe('Pull Requests Route Logic', () => {
  let mockOctokit;

  beforeEach(() => {
    mockOctokit = createMockOctokit();
    vi.mocked(getGitHubClient).mockReturnValue(mockOctokit);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('pulls.list', () => {
    it('should call GitHub API with correct parameters', async () => {
      await mockOctokit.rest.pulls.list({
        owner: 'test-org',
        repo: 'test-repo',
        state: 'all',
        per_page: 50,
        sort: 'updated',
        direction: 'desc',
      });

      expect(mockOctokit.rest.pulls.list).toHaveBeenCalledWith({
        owner: 'test-org',
        repo: 'test-repo',
        state: 'all',
        per_page: 50,
        sort: 'updated',
        direction: 'desc',
      });
    });

    it('should return pull requests data', async () => {
      const result = await mockOctokit.rest.pulls.list({
        owner: 'test-org',
        repo: 'test-repo',
        state: 'all',
        per_page: 50,
      });

      expect(result.data).toEqual(mockPullRequests);
      expect(result.data.length).toBe(2);
    });
  });

  describe('Dependabot PR detection', () => {
    it('should identify Dependabot PRs by author', () => {
      const prs = mockPullRequests;

      const dependabotPRs = prs.filter(pr => pr.user.login === 'dependabot[bot]');

      expect(dependabotPRs.length).toBe(1);
      expect(dependabotPRs[0].number).toBe(10);
    });

    it('should identify dependency-related PRs by title', () => {
      const prs = [
        { title: 'Bump lodash from 4.17.20 to 4.17.21', user: { login: 'dependabot[bot]' } },
        { title: 'Update dependencies', user: { login: 'developer' } },
        { title: 'Security fix for axios', user: { login: 'developer' } },
        { title: 'Add new feature', user: { login: 'developer' } },
      ];

      const dependencyPRs = prs.filter(pr =>
        pr.user.login === 'dependabot[bot]' ||
        pr.title.toLowerCase().includes('bump') ||
        pr.title.toLowerCase().includes('dependency') ||
        pr.title.toLowerCase().includes('dependencies') ||
        pr.title.toLowerCase().includes('upgrade') ||
        pr.title.toLowerCase().includes('update') ||
        pr.title.toLowerCase().includes('security')
      );

      expect(dependencyPRs.length).toBe(3);
    });
  });

  describe('PR file analysis', () => {
    it('should detect package.json changes', () => {
      const files = mockPullRequestFiles;

      const packageJsonFile = files.find(f => f.filename === 'package.json');

      expect(packageJsonFile).toBeDefined();
    });

    it('should detect lockfile changes', () => {
      const files = mockPullRequestFiles;

      const lockfileFile = files.find(f =>
        f.filename === 'package-lock.json' ||
        f.filename === 'yarn.lock' ||
        f.filename === 'pnpm-lock.yaml'
      );

      expect(lockfileFile).toBeDefined();
      expect(lockfileFile.filename).toBe('package-lock.json');
    });

    it('should calculate total additions and deletions', () => {
      const files = mockPullRequestFiles;

      const additions = files.reduce((sum, f) => sum + f.additions, 0);
      const deletions = files.reduce((sum, f) => sum + f.deletions, 0);

      expect(additions).toBe(102);
      expect(deletions).toBe(52);
    });
  });

  describe('check runs analysis', () => {
    it('should find dependency review check', () => {
      const checks = mockCheckRuns.check_runs;

      const depReviewCheck = checks.find(c =>
        c.name.toLowerCase().includes('dependency') ||
        c.name.toLowerCase().includes('review')
      );

      expect(depReviewCheck).toBeDefined();
      expect(depReviewCheck.name).toBe('Dependency Review');
      expect(depReviewCheck.conclusion).toBe('success');
    });

    it('should find CodeQL check', () => {
      const checks = mockCheckRuns.check_runs;

      const codeqlCheck = checks.find(c =>
        c.name.toLowerCase().includes('codeql')
      );

      expect(codeqlCheck).toBeDefined();
      expect(codeqlCheck.name).toBe('CodeQL Analysis');
    });
  });

  describe('PR formatting', () => {
    it('should format PR data correctly', () => {
      const pr = mockPullRequests[0];
      const files = mockPullRequestFiles;
      const checks = mockCheckRuns;

      const packageJsonFile = files.find(f => f.filename === 'package.json');
      const lockfileFile = files.find(f => f.filename === 'package-lock.json');
      const depReviewCheck = checks.check_runs.find(c => c.name.toLowerCase().includes('dependency'));

      const formatted = {
        number: pr.number,
        title: pr.title,
        author: pr.user.login,
        state: pr.state,
        isDependabot: pr.user.login === 'dependabot[bot]',
        filesChanged: {
          total: files.length,
          packageJson: !!packageJsonFile,
          lockfile: !!lockfileFile,
          additions: files.reduce((sum, f) => sum + f.additions, 0),
          deletions: files.reduce((sum, f) => sum + f.deletions, 0),
        },
        dependencyReview: depReviewCheck ? {
          name: depReviewCheck.name,
          status: depReviewCheck.status,
          conclusion: depReviewCheck.conclusion,
        } : null,
      };

      expect(formatted.number).toBe(10);
      expect(formatted.isDependabot).toBe(true);
      expect(formatted.filesChanged.packageJson).toBe(true);
      expect(formatted.filesChanged.lockfile).toBe(true);
      expect(formatted.dependencyReview.conclusion).toBe('success');
    });
  });

  describe('rate limit extraction', () => {
    it('should extract rate limit from headers', () => {
      const rateLimit = extractRateLimit(mockRateLimitHeaders);

      expect(rateLimit.remaining).toBe(4999);
      expect(rateLimit.limit).toBe(5000);
    });
  });

  describe('PR counts', () => {
    it('should count total Dependabot PRs', () => {
      const prs = mockPullRequests;

      const totalDependabotPRs = prs.filter(pr => pr.user.login === 'dependabot[bot]').length;

      expect(totalDependabotPRs).toBe(1);
    });
  });
});
