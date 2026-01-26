/**
 * Dependabot Alerts Routes
 *
 * Fetches and returns Dependabot alerts from the GitHub API.
 *
 * EXAM TIP (Domain 3 - 35%): Dependabot alerts are notifications about
 * vulnerable dependencies in your repository. They're generated when:
 * 1. A new vulnerability is published in the GitHub Advisory Database
 * 2. The Dependency Graph detects a matching package in your repo
 *
 * Alerts include:
 * - Affected package and version
 * - Vulnerability severity (critical, high, medium, low)
 * - Advisory information (CVE, GHSA, summary)
 * - Remediation guidance (patched version)
 */

import { Router } from 'express';
import { getGitHubClient, extractRateLimit } from '../github/client.js';
import { config } from '../config.js';
import { cache } from '../middleware/cache.js';

const router = Router();

/**
 * GET /api/alerts
 * Returns Dependabot alerts for the configured repository
 *
 * Query Parameters:
 * - state: 'open' | 'fixed' | 'dismissed' (default: 'open')
 * - severity: 'critical' | 'high' | 'medium' | 'low' (optional filter)
 */
router.get('/', cache(config.cacheTTL), async (req, res, next) => {
  try {
    const { state = 'open', severity } = req.query;
    const octokit = getGitHubClient();

    // ==========================================================================
    // Fetch Dependabot Alerts
    // ==========================================================================
    // EXAM TIP: This endpoint requires the 'security_events' permission
    // for private repositories. Public repos can read alerts without it.
    //
    // API Docs: https://docs.github.com/en/rest/dependabot/alerts

    const { data: alerts, headers } = await octokit.rest.dependabot.listAlertsForRepo({
      owner: config.owner,
      repo: config.repo,
      state,
      severity: severity || undefined,
      per_page: 100,
    });

    // ==========================================================================
    // Calculate Severity Breakdown
    // ==========================================================================
    // EXAM TIP: Understanding severity distribution helps prioritize
    // remediation. Critical and high severity issues should be addressed first.

    const bySeverity = alerts.reduce((acc, alert) => {
      const sev = alert.security_advisory?.severity || 'unknown';
      acc[sev] = (acc[sev] || 0) + 1;
      return acc;
    }, { critical: 0, high: 0, medium: 0, low: 0 });

    // ==========================================================================
    // Format Response
    // ==========================================================================

    res.json({
      data: {
        total: alerts.length,
        bySeverity,
        alerts: alerts.map(formatAlert),
      },
      meta: {
        cached: false,
        fetchedAt: new Date().toISOString(),
        rateLimit: extractRateLimit(headers),
        filters: { state, severity: severity || 'all' },
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/alerts/:number
 * Returns a single Dependabot alert by number
 */
router.get('/:number', cache(config.cacheTTL), async (req, res, next) => {
  try {
    const { number } = req.params;
    const octokit = getGitHubClient();

    const { data: alert, headers } = await octokit.rest.dependabot.getAlert({
      owner: config.owner,
      repo: config.repo,
      alert_number: parseInt(number, 10),
    });

    res.json({
      data: formatAlert(alert),
      meta: {
        cached: false,
        fetchedAt: new Date().toISOString(),
        rateLimit: extractRateLimit(headers),
      },
    });
  } catch (error) {
    next(error);
  }
});

// =============================================================================
// Helper Functions
// =============================================================================

/**
 * Formats a Dependabot alert for the API response
 * @param {Object} alert - Raw alert from GitHub API
 * @returns {Object} Formatted alert
 */
function formatAlert(alert) {
  return {
    number: alert.number,
    state: alert.state,

    // Dependency information
    dependency: {
      package: {
        name: alert.dependency?.package?.name,
        ecosystem: alert.dependency?.package?.ecosystem,
      },
      manifestPath: alert.dependency?.manifest_path,
      scope: alert.dependency?.scope,
    },

    // Security advisory details
    // EXAM TIP: GHSA IDs are GitHub's own advisory identifiers.
    // CVE IDs are the industry-standard Common Vulnerabilities and Exposures.
    securityAdvisory: {
      ghsaId: alert.security_advisory?.ghsa_id,
      cveId: alert.security_advisory?.cve_id,
      summary: alert.security_advisory?.summary,
      description: alert.security_advisory?.description,
      severity: alert.security_advisory?.severity,
      cvssScore: alert.security_advisory?.cvss?.score,
      cvssVector: alert.security_advisory?.cvss?.vector_string,
      cwes: alert.security_advisory?.cwes?.map(cwe => ({
        id: cwe.cwe_id,
        name: cwe.name,
      })),
      publishedAt: alert.security_advisory?.published_at,
      references: alert.security_advisory?.references?.map(ref => ref.url),
    },

    // Vulnerability specifics
    securityVulnerability: {
      vulnerableVersionRange: alert.security_vulnerability?.vulnerable_version_range,
      firstPatchedVersion: alert.security_vulnerability?.first_patched_version?.identifier,
    },

    // Timestamps
    createdAt: alert.created_at,
    updatedAt: alert.updated_at,
    dismissedAt: alert.dismissed_at,
    dismissedBy: alert.dismissed_by?.login,
    dismissedReason: alert.dismissed_reason,
    fixedAt: alert.fixed_at,

    // Links
    htmlUrl: alert.html_url,
  };
}

export default router;
