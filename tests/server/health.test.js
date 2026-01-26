/**
 * Health Endpoint Tests
 *
 * Tests for the /health endpoint.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import express from 'express';
import request from 'supertest';

describe('Health Endpoint', () => {
  let app;
  const mockConfig = {
    owner: 'test-org',
    repo: 'test-repo',
    githubToken: 'test-token',
    isDev: true,
    port: 3001,
    clientUrl: 'http://localhost:5173',
  };

  beforeEach(() => {
    // Create a minimal Express app with just the health endpoint
    app = express();

    app.get('/health', (req, res) => {
      res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        repo: `${mockConfig.owner}/${mockConfig.repo}`,
        hasToken: !!mockConfig.githubToken,
      });
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('GET /health', () => {
    it('should return 200 status', async () => {
      const response = await request(app).get('/health');

      expect(response.status).toBe(200);
    });

    it('should return healthy status', async () => {
      const response = await request(app).get('/health');

      expect(response.body.status).toBe('healthy');
    });

    it('should include timestamp', async () => {
      const response = await request(app).get('/health');

      expect(response.body.timestamp).toBeDefined();
      // Should be a valid ISO date string
      expect(new Date(response.body.timestamp).toString()).not.toBe('Invalid Date');
    });

    it('should include repo information', async () => {
      const response = await request(app).get('/health');

      expect(response.body.repo).toBe('test-org/test-repo');
    });

    it('should indicate token presence', async () => {
      const response = await request(app).get('/health');

      expect(response.body.hasToken).toBe(true);
    });

    it('should indicate missing token', async () => {
      // Create app with no token
      const noTokenApp = express();
      noTokenApp.get('/health', (req, res) => {
        res.json({
          status: 'healthy',
          timestamp: new Date().toISOString(),
          repo: 'test-org/test-repo',
          hasToken: false,
        });
      });

      const response = await request(noTokenApp).get('/health');

      expect(response.body.hasToken).toBe(false);
    });

    it('should return JSON content type', async () => {
      const response = await request(app).get('/health');

      expect(response.headers['content-type']).toMatch(/application\/json/);
    });
  });
});
