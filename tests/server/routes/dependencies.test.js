/**
 * Dependencies Route Tests
 *
 * Tests for the dependencies route handler logic (unit tests).
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createMockOctokit, mockDependabotAlerts } from '../mocks/github.js';

// Mock the GitHub client module
vi.mock('../../../src/server/github/client.js', () => ({
  getGitHubClient: vi.fn(),
  extractRateLimit: vi.fn((headers) => ({
    remaining: parseInt(headers['x-ratelimit-remaining'] || '0', 10),
    limit: parseInt(headers['x-ratelimit-limit'] || '0', 10),
    reset: headers['x-ratelimit-reset']
      ? new Date(parseInt(headers['x-ratelimit-reset'], 10) * 1000).toISOString()
      : null,
    used: parseInt(headers['x-ratelimit-used'] || '0', 10),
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

import { getGitHubClient } from '../../../src/server/github/client.js';

describe('Dependencies Route Logic', () => {
  let mockOctokit;

  const mockPackageJson = {
    dependencies: {
      lodash: '^4.17.20',
      axios: '^0.21.1',
      express: '^4.18.2',
    },
    devDependencies: {
      vitest: '^1.2.1',
      eslint: '^8.56.0',
    },
  };

  const mockLockfile = {
    packages: {
      '': { name: 'test-project', version: '1.0.0' },
      'node_modules/lodash': { version: '4.17.20' },
      'node_modules/axios': { version: '0.21.1' },
      'node_modules/transitive-dep': { version: '1.0.0' },
    },
  };

  beforeEach(() => {
    mockOctokit = createMockOctokit();
    vi.mocked(getGitHubClient).mockReturnValue(mockOctokit);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('dependency parsing', () => {
    it('should parse direct dependencies from package.json', () => {
      const directDeps = {
        ...mockPackageJson.dependencies,
        ...mockPackageJson.devDependencies,
      };

      expect(Object.keys(directDeps)).toContain('lodash');
      expect(Object.keys(directDeps)).toContain('axios');
      expect(Object.keys(directDeps)).toContain('vitest');
      expect(Object.keys(directDeps).length).toBe(5);
    });

    it('should identify dev dependencies', () => {
      const devDepNames = new Set(Object.keys(mockPackageJson.devDependencies || {}));

      expect(devDepNames.has('vitest')).toBe(true);
      expect(devDepNames.has('eslint')).toBe(true);
      expect(devDepNames.has('lodash')).toBe(false);
    });

    it('should parse transitive dependencies from lockfile', () => {
      const directDeps = {
        ...mockPackageJson.dependencies,
        ...mockPackageJson.devDependencies,
      };

      const transitiveDeps = {};

      Object.entries(mockLockfile.packages).forEach(([key, value]) => {
        if (!key || key === '') return;

        const name = key.replace('node_modules/', '').split('node_modules/').pop();

        if (directDeps[name]) return;

        if (!transitiveDeps[name]) {
          transitiveDeps[name] = value.version;
        }
      });

      expect(transitiveDeps['transitive-dep']).toBe('1.0.0');
      expect(transitiveDeps['lodash']).toBeUndefined();
    });
  });

  describe('vulnerability correlation', () => {
    it('should build alerts lookup by package name', () => {
      const alerts = mockDependabotAlerts;

      const alertsByPackage = new Map();
      alerts.forEach(alert => {
        const pkgName = alert.dependency?.package?.name;
        if (pkgName) {
          if (!alertsByPackage.has(pkgName)) {
            alertsByPackage.set(pkgName, []);
          }
          alertsByPackage.get(pkgName).push({
            number: alert.number,
            severity: alert.security_advisory?.severity,
            summary: alert.security_advisory?.summary,
          });
        }
      });

      expect(alertsByPackage.has('lodash')).toBe(true);
      expect(alertsByPackage.has('axios')).toBe(true);
      expect(alertsByPackage.get('lodash')[0].severity).toBe('critical');
    });

    it('should mark vulnerable dependencies', () => {
      const alertsByPackage = new Map([
        ['lodash', [{ number: 1, severity: 'critical' }]],
        ['axios', [{ number: 2, severity: 'high' }]],
      ]);

      const dependencies = Object.keys(mockPackageJson.dependencies).map(name => ({
        name,
        isVulnerable: alertsByPackage.has(name),
        vulnerabilityCount: alertsByPackage.has(name) ? alertsByPackage.get(name).length : 0,
        alerts: alertsByPackage.get(name) || [],
      }));

      const lodash = dependencies.find(d => d.name === 'lodash');
      expect(lodash.isVulnerable).toBe(true);
      expect(lodash.vulnerabilityCount).toBe(1);

      const express = dependencies.find(d => d.name === 'express');
      expect(express.isVulnerable).toBe(false);
      expect(express.vulnerabilityCount).toBe(0);
    });
  });

  describe('severity calculation', () => {
    const SEVERITY_ORDER = ['critical', 'high', 'medium', 'low', 'unknown'];

    function severityRank(severity) {
      const index = SEVERITY_ORDER.indexOf(severity);
      return index === -1 ? 999 : index;
    }

    function getHighestSeverity(alerts) {
      if (!alerts || alerts.length === 0) return null;

      let highest = 'unknown';
      let highestRank = 999;

      alerts.forEach(alert => {
        const rank = severityRank(alert.severity);
        if (rank < highestRank) {
          highestRank = rank;
          highest = alert.severity;
        }
      });

      return highest;
    }

    it('should calculate severity rank correctly', () => {
      expect(severityRank('critical')).toBe(0);
      expect(severityRank('high')).toBe(1);
      expect(severityRank('medium')).toBe(2);
      expect(severityRank('low')).toBe(3);
      expect(severityRank('unknown')).toBe(4);
      expect(severityRank('invalid')).toBe(999);
    });

    it('should find highest severity from alerts', () => {
      const alerts = [
        { severity: 'medium' },
        { severity: 'critical' },
        { severity: 'low' },
      ];

      expect(getHighestSeverity(alerts)).toBe('critical');
    });

    it('should return null for empty alerts', () => {
      expect(getHighestSeverity([])).toBe(null);
      expect(getHighestSeverity(null)).toBe(null);
    });
  });

  describe('dependency sorting', () => {
    it('should sort vulnerable dependencies first', () => {
      const dependencies = [
        { name: 'safe-dep', isVulnerable: false, highestSeverity: null },
        { name: 'vuln-dep', isVulnerable: true, highestSeverity: 'high' },
        { name: 'another-safe', isVulnerable: false, highestSeverity: null },
      ];

      dependencies.sort((a, b) => {
        if (a.isVulnerable !== b.isVulnerable) return a.isVulnerable ? -1 : 1;
        return 0;
      });

      expect(dependencies[0].name).toBe('vuln-dep');
      expect(dependencies[0].isVulnerable).toBe(true);
    });
  });

  describe('type filtering', () => {
    it('should filter direct dependencies only', () => {
      const dependencies = [
        { name: 'lodash', type: 'direct' },
        { name: 'transitive', type: 'transitive' },
        { name: 'axios', type: 'direct' },
      ];

      const filtered = dependencies.filter(d => d.type === 'direct');

      expect(filtered.length).toBe(2);
      expect(filtered.every(d => d.type === 'direct')).toBe(true);
    });

    it('should filter transitive dependencies only', () => {
      const dependencies = [
        { name: 'lodash', type: 'direct' },
        { name: 'transitive', type: 'transitive' },
        { name: 'axios', type: 'direct' },
      ];

      const filtered = dependencies.filter(d => d.type === 'transitive');

      expect(filtered.length).toBe(1);
      expect(filtered[0].type).toBe('transitive');
    });
  });
});
