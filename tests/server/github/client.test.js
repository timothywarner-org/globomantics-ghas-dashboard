/**
 * GitHub Client Tests
 *
 * Tests for the GitHub API client module.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createGitHubClient, getGitHubClient, resetGitHubClient, extractRateLimit } from '../../../src/server/github/client.js';

// Mock @octokit/rest
vi.mock('@octokit/rest', () => ({
  Octokit: vi.fn().mockImplementation((options) => ({
    options,
    rest: {
      repos: { get: vi.fn() },
    },
  })),
}));

// Mock config
vi.mock('../../../src/server/config.js', () => ({
  config: {
    githubToken: 'test-token-123',
    isDev: true,
  },
}));

describe('GitHub Client', () => {
  beforeEach(() => {
    resetGitHubClient();
    vi.clearAllMocks();
  });

  afterEach(() => {
    resetGitHubClient();
  });

  describe('createGitHubClient()', () => {
    it('should create an Octokit instance', () => {
      const client = createGitHubClient();
      expect(client).toBeDefined();
      expect(client.rest).toBeDefined();
    });

    it('should configure auth token from config', async () => {
      const { Octokit } = await import('@octokit/rest');
      createGitHubClient();

      expect(Octokit).toHaveBeenCalledWith(
        expect.objectContaining({
          auth: 'test-token-123',
        })
      );
    });

    it('should set user agent', async () => {
      const { Octokit } = await import('@octokit/rest');
      createGitHubClient();

      expect(Octokit).toHaveBeenCalledWith(
        expect.objectContaining({
          userAgent: expect.stringContaining('globomantics-ghas-dashboard'),
        })
      );
    });

    it('should set base URL to github.com', async () => {
      const { Octokit } = await import('@octokit/rest');
      createGitHubClient();

      expect(Octokit).toHaveBeenCalledWith(
        expect.objectContaining({
          baseUrl: 'https://api.github.com',
        })
      );
    });
  });

  describe('getGitHubClient()', () => {
    it('should return the same instance on subsequent calls (singleton)', () => {
      const client1 = getGitHubClient();
      const client2 = getGitHubClient();

      expect(client1).toBe(client2);
    });

    it('should create new instance after reset', () => {
      const client1 = getGitHubClient();
      resetGitHubClient();
      const client2 = getGitHubClient();

      // They should be different object references
      expect(client1).not.toBe(client2);
    });
  });

  describe('resetGitHubClient()', () => {
    it('should reset the singleton instance', () => {
      const client1 = getGitHubClient();
      expect(client1).toBeDefined();

      resetGitHubClient();

      // After reset, getGitHubClient creates new instance
      const client2 = getGitHubClient();
      expect(client2).toBeDefined();
      expect(client1).not.toBe(client2);
    });
  });

  describe('extractRateLimit()', () => {
    it('should extract rate limit information from headers', () => {
      const headers = {
        'x-ratelimit-remaining': '4999',
        'x-ratelimit-limit': '5000',
        'x-ratelimit-reset': '1706284800',
        'x-ratelimit-used': '1',
      };

      const rateLimit = extractRateLimit(headers);

      expect(rateLimit.remaining).toBe(4999);
      expect(rateLimit.limit).toBe(5000);
      expect(rateLimit.used).toBe(1);
      expect(rateLimit.reset).toBeDefined();
    });

    it('should convert reset timestamp to ISO string', () => {
      const timestamp = 1706284800;
      const headers = {
        'x-ratelimit-remaining': '4999',
        'x-ratelimit-limit': '5000',
        'x-ratelimit-reset': String(timestamp),
        'x-ratelimit-used': '1',
      };

      const rateLimit = extractRateLimit(headers);

      // Should be a valid ISO date string
      expect(rateLimit.reset).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    });

    it('should handle string values correctly', () => {
      const headers = {
        'x-ratelimit-remaining': '100',
        'x-ratelimit-limit': '200',
        'x-ratelimit-reset': '1706284800',
        'x-ratelimit-used': '100',
      };

      const rateLimit = extractRateLimit(headers);

      expect(typeof rateLimit.remaining).toBe('number');
      expect(typeof rateLimit.limit).toBe('number');
      expect(typeof rateLimit.used).toBe('number');
    });

    it('should throw error with missing headers (Date invalid)', () => {
      const headers = {};

      // The function will throw because it tries to create an invalid Date
      expect(() => extractRateLimit(headers)).toThrow();
    });
  });
});
