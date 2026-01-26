/**
 * Cache Middleware Tests
 *
 * Tests for the in-memory cache middleware.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { cache, clearCache, clearCacheKey, getCacheStats } from '../../../src/server/middleware/cache.js';

describe('Cache Middleware', () => {
  let mockReq;
  let mockRes;
  let mockNext;
  let originalJson;

  beforeEach(() => {
    // Clear cache before each test
    clearCache();

    // Mock request object
    mockReq = {
      method: 'GET',
      originalUrl: '/api/test',
    };

    // Mock response object
    originalJson = vi.fn().mockReturnValue(undefined);
    mockRes = {
      json: originalJson,
      statusCode: 200,
    };

    // Mock next function
    mockNext = vi.fn();
  });

  afterEach(() => {
    clearCache();
  });

  describe('cache()', () => {
    it('should call next() when no cached data exists', () => {
      const middleware = cache(300000); // 5 minutes

      middleware(mockReq, mockRes, mockNext);

      expect(mockNext).toHaveBeenCalledTimes(1);
    });

    it('should cache response data on first request', () => {
      const middleware = cache(300000);
      const responseData = { data: { message: 'test' }, meta: { cached: false } };

      middleware(mockReq, mockRes, mockNext);

      // Simulate route handler calling res.json
      mockRes.json(responseData);

      // Check cache stats
      const stats = getCacheStats();
      expect(stats.size).toBe(1);
      expect(stats.keys).toContain('GET:/api/test');
    });

    it('should return cached data on subsequent requests within TTL', () => {
      const middleware = cache(300000);
      const responseData = { data: { message: 'test' }, meta: { cached: false } };

      // First request - caches the response
      middleware(mockReq, mockRes, mockNext);
      mockRes.json(responseData);

      // Reset mocks for second request
      const secondJson = vi.fn();
      const secondRes = { json: secondJson, statusCode: 200 };
      const secondNext = vi.fn();

      // Second request - should return cached data
      middleware(mockReq, secondRes, secondNext);

      // Should not call next (returns cached data immediately)
      expect(secondJson).toHaveBeenCalledTimes(1);
      expect(secondNext).not.toHaveBeenCalled();

      // Cached response should have meta.cached = true
      const cachedResponse = secondJson.mock.calls[0][0];
      expect(cachedResponse.meta.cached).toBe(true);
      expect(cachedResponse.meta.cachedAt).toBeDefined();
    });

    it('should not cache non-200 responses', () => {
      const middleware = cache(300000);
      mockRes.statusCode = 500;

      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ error: 'Server error' });

      const stats = getCacheStats();
      expect(stats.size).toBe(0);
    });

    it('should create unique cache keys for different endpoints', () => {
      const middleware = cache(300000);

      // First endpoint
      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ data: { endpoint: 'test' }, meta: {} });

      // Second endpoint
      const secondReq = { method: 'GET', originalUrl: '/api/other' };
      const secondJson = vi.fn();
      const secondRes = { json: secondJson, statusCode: 200 };

      middleware(secondReq, secondRes, vi.fn());
      secondRes.json({ data: { endpoint: 'other' }, meta: {} });

      const stats = getCacheStats();
      expect(stats.size).toBe(2);
      expect(stats.keys).toContain('GET:/api/test');
      expect(stats.keys).toContain('GET:/api/other');
    });

    it('should create unique cache keys for different HTTP methods', () => {
      const middleware = cache(300000);

      // GET request
      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ data: { method: 'get' }, meta: {} });

      // POST request to same URL
      const postReq = { method: 'POST', originalUrl: '/api/test' };
      const postJson = vi.fn();
      const postRes = { json: postJson, statusCode: 200 };

      middleware(postReq, postRes, vi.fn());
      postRes.json({ data: { method: 'post' }, meta: {} });

      const stats = getCacheStats();
      expect(stats.size).toBe(2);
      expect(stats.keys).toContain('GET:/api/test');
      expect(stats.keys).toContain('POST:/api/test');
    });

    it('should expire cache after TTL', async () => {
      // Use a very short TTL for testing
      const middleware = cache(50); // 50ms
      const responseData = { data: { message: 'test' }, meta: { cached: false } };

      // First request
      middleware(mockReq, mockRes, mockNext);
      mockRes.json(responseData);

      // Wait for cache to expire
      await new Promise(resolve => setTimeout(resolve, 100));

      // Second request - cache should be expired
      const secondNext = vi.fn();
      const secondRes = { json: vi.fn(), statusCode: 200 };

      middleware(mockReq, secondRes, secondNext);

      // Should call next() since cache expired
      expect(secondNext).toHaveBeenCalledTimes(1);
    });
  });

  describe('clearCache()', () => {
    it('should clear all cached data', () => {
      const middleware = cache(300000);

      // Add some cached data
      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ data: {}, meta: {} });

      expect(getCacheStats().size).toBe(1);

      // Clear cache
      clearCache();

      expect(getCacheStats().size).toBe(0);
    });
  });

  describe('clearCacheKey()', () => {
    it('should clear specific cache key', () => {
      const middleware = cache(300000);

      // Add data for two endpoints
      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ data: {}, meta: {} });

      const secondReq = { method: 'GET', originalUrl: '/api/other' };
      const secondRes = { json: vi.fn(), statusCode: 200 };
      middleware(secondReq, secondRes, vi.fn());
      secondRes.json({ data: {}, meta: {} });

      expect(getCacheStats().size).toBe(2);

      // Clear specific key
      clearCacheKey('GET:/api/test');

      const stats = getCacheStats();
      expect(stats.size).toBe(1);
      expect(stats.keys).not.toContain('GET:/api/test');
      expect(stats.keys).toContain('GET:/api/other');
    });

    it('should handle clearing non-existent key gracefully', () => {
      expect(() => clearCacheKey('non-existent')).not.toThrow();
    });
  });

  describe('getCacheStats()', () => {
    it('should return empty stats for empty cache', () => {
      const stats = getCacheStats();
      expect(stats.size).toBe(0);
      expect(stats.keys).toEqual([]);
    });

    it('should return correct stats', () => {
      const middleware = cache(300000);

      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ data: {}, meta: {} });

      const stats = getCacheStats();
      expect(stats.size).toBe(1);
      expect(stats.keys).toHaveLength(1);
    });
  });
});
