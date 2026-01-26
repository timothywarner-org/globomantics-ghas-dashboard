/**
 * Dependencies Routes
 *
 * Parses the repository's package.json and lockfile to extract
 * dependency information, then correlates with Dependabot alerts.
 *
 * EXAM TIP (Domain 3 - 35%): The Dependency Graph is the foundation
 * for all GHAS dependency features. It tracks:
 * 1. Direct dependencies (in package.json)
 * 2. Transitive dependencies (in package-lock.json)
 * 3. The full dependency tree and relationships
 *
 * Understanding the difference between direct and transitive vulnerabilities
 * is critical for GH-500. Direct vulns are easier to fix (update package.json).
 * Transitive vulns may require updating a direct dependency that pulls in
 * the vulnerable package.
 */

import { Router } from 'express';
import { readFile } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { getGitHubClient, extractRateLimit } from '../github/client.js';
import { config } from '../config.js';
import { cache } from '../middleware/cache.js';

const router = Router();
const __dirname = dirname(fileURLToPath(import.meta.url));

// Path to project root (up from src/server/routes)
const PROJECT_ROOT = join(__dirname, '..', '..', '..');

/**
 * GET /api/dependencies
 * Returns parsed dependencies with vulnerability correlation
 *
 * Query Parameters:
 * - type: 'direct' | 'transitive' | 'all' (default: 'all')
 */
router.get('/', cache(config.cacheTTL), async (req, res, next) => {
  try {
    const { type = 'all' } = req.query;
    const octokit = getGitHubClient();

    // ==========================================================================
    // Read Local Package Files
    // ==========================================================================
    // DOGFOODING: We read our OWN package files to demonstrate
    // the self-referential nature of this dashboard

    const packageJsonPath = join(PROJECT_ROOT, 'package.json');
    const lockfilePath = join(PROJECT_ROOT, 'package-lock.json');

    const [packageJsonContent, lockfileContent] = await Promise.all([
      readFile(packageJsonPath, 'utf-8'),
      readFile(lockfilePath, 'utf-8').catch(() => null),
    ]);

    const packageJson = JSON.parse(packageJsonContent);
    const lockfile = lockfileContent ? JSON.parse(lockfileContent) : null;

    // ==========================================================================
    // Fetch Dependabot Alerts for Correlation
    // ==========================================================================

    let alerts = [];
    let rateLimit = null;

    try {
      const response = await octokit.rest.dependabot.listAlertsForRepo({
        owner: config.owner,
        repo: config.repo,
        state: 'open',
        per_page: 100,
      });
      alerts = response.data;
      rateLimit = extractRateLimit(response.headers);
    } catch (err) {
      // If we can't fetch alerts (e.g., GHAS not enabled), continue without them
      console.warn('Could not fetch Dependabot alerts:', err.message);
    }

    // Build lookup map: package name -> alerts
    const alertsByPackage = new Map();
    alerts.forEach(alert => {
      const pkgName = alert.dependency?.package?.name;
      if (pkgName) {
        if (!alertsByPackage.has(pkgName)) {
          alertsByPackage.set(pkgName, []);
        }
        alertsByPackage.get(pkgName).push({
          number: alert.number,
          ghsaId: alert.security_advisory?.ghsa_id,
          cveId: alert.security_advisory?.cve_id,
          severity: alert.security_advisory?.severity,
          summary: alert.security_advisory?.summary,
          fixedIn: alert.security_vulnerability?.first_patched_version?.identifier,
          htmlUrl: alert.html_url,
        });
      }
    });

    // ==========================================================================
    // Parse Direct Dependencies
    // ==========================================================================

    const directDeps = {
      ...packageJson.dependencies,
      ...packageJson.devDependencies,
    };

    const devDepNames = new Set(Object.keys(packageJson.devDependencies || {}));

    // ==========================================================================
    // Parse Transitive Dependencies from Lockfile
    // ==========================================================================
    // EXAM TIP: npm v3+ lockfiles use a "packages" object with flattened paths

    const transitiveDeps = {};

    if (lockfile?.packages) {
      Object.entries(lockfile.packages).forEach(([key, value]) => {
        // Skip root package and direct dependencies
        if (!key || key === '') return;

        const name = key.replace('node_modules/', '').split('node_modules/').pop();

        // Skip if it's a direct dependency
        if (directDeps[name]) return;

        // Only add if we haven't seen this package name
        if (!transitiveDeps[name]) {
          transitiveDeps[name] = value.version;
        }
      });
    }

    // ==========================================================================
    // Build Dependencies List
    // ==========================================================================

    const dependencies = [];

    // Process direct dependencies
    Object.entries(directDeps).forEach(([name, versionSpec]) => {
      const cleanVersion = versionSpec.replace(/[\^~>=<]/g, '').split(' ')[0];
      const pkgAlerts = alertsByPackage.get(name) || [];

      dependencies.push({
        name,
        version: cleanVersion,
        versionSpec,
        type: 'direct',
        isDev: devDepNames.has(name),
        isVulnerable: pkgAlerts.length > 0,
        vulnerabilityCount: pkgAlerts.length,
        alerts: pkgAlerts,
        highestSeverity: getHighestSeverity(pkgAlerts),
      });
    });

    // Process transitive dependencies (limit for performance)
    const transitiveEntries = Object.entries(transitiveDeps).slice(0, 300);
    transitiveEntries.forEach(([name, version]) => {
      const pkgAlerts = alertsByPackage.get(name) || [];

      dependencies.push({
        name,
        version,
        versionSpec: version,
        type: 'transitive',
        isDev: false,
        isVulnerable: pkgAlerts.length > 0,
        vulnerabilityCount: pkgAlerts.length,
        alerts: pkgAlerts,
        highestSeverity: getHighestSeverity(pkgAlerts),
      });
    });

    // ==========================================================================
    // Filter by Type
    // ==========================================================================

    let filteredDeps = dependencies;
    if (type !== 'all') {
      filteredDeps = dependencies.filter(d => d.type === type);
    }

    // Sort: vulnerable first, then by severity, then alphabetically
    filteredDeps.sort((a, b) => {
      if (a.isVulnerable !== b.isVulnerable) return a.isVulnerable ? -1 : 1;
      if (a.highestSeverity !== b.highestSeverity) {
        return severityRank(a.highestSeverity) - severityRank(b.highestSeverity);
      }
      return a.name.localeCompare(b.name);
    });

    // ==========================================================================
    // Response
    // ==========================================================================

    res.json({
      data: {
        total: dependencies.length,
        direct: Object.keys(directDeps).length,
        transitive: Object.keys(transitiveDeps).length,
        vulnerable: dependencies.filter(d => d.isVulnerable).length,
        vulnerableDirect: dependencies.filter(d => d.isVulnerable && d.type === 'direct').length,
        vulnerableTransitive: dependencies.filter(d => d.isVulnerable && d.type === 'transitive').length,
        dependencies: filteredDeps,
      },
      meta: {
        cached: false,
        fetchedAt: new Date().toISOString(),
        rateLimit,
        filters: { type },
        source: {
          packageJson: 'package.json',
          lockfile: lockfile ? 'package-lock.json' : null,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

// =============================================================================
// Helper Functions
// =============================================================================

const SEVERITY_ORDER = ['critical', 'high', 'medium', 'low', 'unknown'];

/**
 * Returns numeric rank for severity (lower = more severe)
 */
function severityRank(severity) {
  const index = SEVERITY_ORDER.indexOf(severity);
  return index === -1 ? 999 : index;
}

/**
 * Gets the highest severity from a list of alerts
 */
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

export default router;
