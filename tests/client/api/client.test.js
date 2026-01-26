/**
 * API Client Tests
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fetchAPI, APIError, getErrorMessage } from '../../../src/client/api/client.js';

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('API Client', () => {
  beforeEach(() => {
    mockFetch.mockClear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('fetchAPI()', () => {
    it('should make GET request to the correct endpoint', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ data: 'test' }),
      });

      await fetchAPI('/api/test');

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/test',
        expect.objectContaining({
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
        })
      );
    });

    it('should return parsed JSON on success', async () => {
      const mockData = { data: { alerts: [] }, meta: { cached: false } };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockData),
      });

      const result = await fetchAPI('/api/alerts');

      expect(result).toEqual(mockData);
    });

    it('should pass custom headers', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({}),
      });

      await fetchAPI('/api/test', {
        headers: { Authorization: 'Bearer token123' },
      });

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/test',
        expect.objectContaining({
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            Authorization: 'Bearer token123',
          }),
        })
      );
    });

    it('should throw APIError on non-200 response', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        json: () => Promise.resolve({ error: 'NOT_FOUND', message: 'Resource not found' }),
      });

      await expect(fetchAPI('/api/missing')).rejects.toThrow(APIError);
    });

    it('should include error code in APIError', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 429,
        json: () => Promise.resolve({ error: 'RATE_LIMITED', message: 'Too many requests' }),
      });

      try {
        await fetchAPI('/api/test');
        expect.fail('Should have thrown');
      } catch (err) {
        expect(err).toBeInstanceOf(APIError);
        expect(err.code).toBe('RATE_LIMITED');
        expect(err.status).toBe(429);
      }
    });

    it('should include status in APIError', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: () => Promise.resolve({ error: 'INTERNAL_ERROR', message: 'Server error' }),
      });

      try {
        await fetchAPI('/api/test');
        expect.fail('Should have thrown');
      } catch (err) {
        expect(err.status).toBe(500);
      }
    });

    it('should handle JSON parse errors gracefully', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: () => Promise.reject(new Error('Invalid JSON')),
      });

      try {
        await fetchAPI('/api/test');
        expect.fail('Should have thrown');
      } catch (err) {
        expect(err).toBeInstanceOf(APIError);
        expect(err.code).toBe('PARSE_ERROR');
      }
    });

    it('should use default message when response has no message', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 403,
        json: () => Promise.resolve({ error: 'FORBIDDEN' }),
      });

      try {
        await fetchAPI('/api/test');
        expect.fail('Should have thrown');
      } catch (err) {
        expect(err.message).toContain('403');
      }
    });

    it('should pass additional fetch options', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve({}),
      });

      await fetchAPI('/api/test', {
        method: 'POST',
        body: JSON.stringify({ data: 'test' }),
      });

      expect(mockFetch).toHaveBeenCalledWith(
        '/api/test',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ data: 'test' }),
        })
      );
    });
  });

  describe('APIError class', () => {
    it('should create error with message', () => {
      const error = new APIError('Test error', 500, 'TEST_ERROR');

      expect(error.message).toBe('Test error');
    });

    it('should create error with status', () => {
      const error = new APIError('Test error', 404, 'NOT_FOUND');

      expect(error.status).toBe(404);
    });

    it('should create error with code', () => {
      const error = new APIError('Test error', 500, 'INTERNAL_ERROR');

      expect(error.code).toBe('INTERNAL_ERROR');
    });

    it('should have name set to APIError', () => {
      const error = new APIError('Test', 500, 'TEST');

      expect(error.name).toBe('APIError');
    });

    it('should be instanceof Error', () => {
      const error = new APIError('Test', 500, 'TEST');

      expect(error).toBeInstanceOf(Error);
    });
  });

  describe('getErrorMessage()', () => {
    it('should return user-friendly message for RATE_LIMITED', () => {
      const error = new APIError('Rate limited', 429, 'RATE_LIMITED');

      const message = getErrorMessage(error);

      expect(message).toContain('rate limit');
      expect(message).toContain('wait');
    });

    it('should return user-friendly message for GHAS_NOT_ENABLED', () => {
      const error = new APIError('GHAS disabled', 403, 'GHAS_NOT_ENABLED');

      const message = getErrorMessage(error);

      expect(message).toContain('GitHub Advanced Security');
    });

    it('should return user-friendly message for UNAUTHORIZED', () => {
      const error = new APIError('Bad credentials', 401, 'UNAUTHORIZED');

      const message = getErrorMessage(error);

      expect(message).toContain('Authentication');
      expect(message).toContain('token');
    });

    it('should return user-friendly message for NOT_FOUND', () => {
      const error = new APIError('Not found', 404, 'NOT_FOUND');

      const message = getErrorMessage(error);

      expect(message).toContain('not found');
    });

    it('should return original message for unknown error codes', () => {
      const error = new APIError('Some custom error', 500, 'CUSTOM_ERROR');

      const message = getErrorMessage(error);

      expect(message).toBe('Some custom error');
    });

    it('should handle Failed to fetch errors', () => {
      const error = new Error('Failed to fetch');

      const message = getErrorMessage(error);

      expect(message).toContain('connect');
      expect(message).toContain('server');
    });

    it('should handle generic errors', () => {
      const error = new Error('Some error');

      const message = getErrorMessage(error);

      expect(message).toBe('Some error');
    });

    it('should handle errors without message', () => {
      const error = {};

      const message = getErrorMessage(error);

      expect(message).toContain('unexpected error');
    });
  });
});
