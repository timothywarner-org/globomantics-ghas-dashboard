/**
 * Error Handler Middleware Tests
 *
 * Tests for the global error handler.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { errorHandler } from '../../../src/server/middleware/errorHandler.js';

describe('Error Handler Middleware', () => {
  let mockReq;
  let mockRes;
  let mockNext;
  let originalEnv;

  beforeEach(() => {
    originalEnv = process.env.NODE_ENV;

    mockReq = {};
    mockRes = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    };
    mockNext = vi.fn();
  });

  afterEach(() => {
    process.env.NODE_ENV = originalEnv;
  });

  describe('GitHub API Error Handling', () => {
    it('should handle rate limit errors (403 with rate limit message)', () => {
      const error = {
        status: 403,
        message: 'API rate limit exceeded',
        response: {
          headers: { 'retry-after': '120' },
        },
      };

      errorHandler(error, mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(429);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: 'RATE_LIMITED',
          message: expect.stringContaining('rate limit'),
          retryAfter: '120', // Header value is passed as-is (string)
        })
      );
    });

    it('should handle GHAS not enabled errors (403 with security message)', () => {
      const error = {
        status: 403,
        message: 'Dependabot alerts are disabled for this repository',
      };

      errorHandler(error, mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(403);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: 'GHAS_NOT_ENABLED',
          message: expect.stringContaining('GitHub Advanced Security'),
        })
      );
    });

    it('should handle authentication errors (401)', () => {
      const error = {
        status: 401,
        message: 'Bad credentials',
      };

      errorHandler(error, mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: 'UNAUTHORIZED',
          message: expect.stringContaining('GitHub token'),
        })
      );
    });

    it('should handle not found errors (404)', () => {
      const error = {
        status: 404,
        message: 'Repository not found',
      };

      errorHandler(error, mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: 'NOT_FOUND',
          message: expect.stringContaining('Repository not found'),
        })
      );
    });

    it('should handle generic GitHub API errors', () => {
      const error = {
        status: 422,
        name: 'ValidationError',
        message: 'Unprocessable Entity',
        documentation_url: 'https://docs.github.com/...',
      };

      errorHandler(error, mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(422);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: 'ValidationError',
          message: 'Unprocessable Entity',
          documentation: 'https://docs.github.com/...',
        })
      );
    });
  });

  describe('Validation Error Handling', () => {
    it('should handle validation errors', () => {
      const error = {
        name: 'ValidationError',
        message: 'Invalid parameter value',
        details: { field: 'severity', reason: 'must be one of: critical, high, medium, low' },
      };

      errorHandler(error, mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: 'VALIDATION_ERROR',
          message: 'Invalid parameter value',
          details: expect.objectContaining({ field: 'severity' }),
        })
      );
    });
  });

  describe('File System Error Handling', () => {
    it('should handle file not found errors (ENOENT)', () => {
      const error = {
        code: 'ENOENT',
        message: 'File not found',
      };

      errorHandler(error, mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: 'FILE_NOT_FOUND',
          message: expect.stringContaining('package.json'),
        })
      );
    });
  });

  describe('Default Error Handling', () => {
    it('should handle unknown errors with 500 status', () => {
      const error = new Error('Unknown error occurred');

      errorHandler(error, mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: 'INTERNAL_ERROR',
          message: expect.stringContaining('unexpected error'),
        })
      );
    });

    it('should include stack trace in development mode', () => {
      process.env.NODE_ENV = 'development';
      const error = new Error('Dev error');
      error.stack = 'Error stack trace';

      errorHandler(error, mockReq, mockRes, mockNext);

      const responseBody = mockRes.json.mock.calls[0][0];
      expect(responseBody.stack).toBeDefined();
      expect(responseBody.details).toBeDefined();
    });

    it('should NOT include stack trace in production mode', () => {
      process.env.NODE_ENV = 'production';
      const error = new Error('Production error');
      error.stack = 'Error stack trace';

      errorHandler(error, mockReq, mockRes, mockNext);

      const responseBody = mockRes.json.mock.calls[0][0];
      expect(responseBody.stack).toBeUndefined();
      expect(responseBody.details).toBeUndefined();
    });
  });

  describe('Edge Cases', () => {
    it('should handle errors without message property', () => {
      const error = { status: 500 };

      errorHandler(error, mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(500);
    });

    it('should handle security message variant', () => {
      const error = {
        status: 403,
        message: 'Must have admin rights to Repository to access security settings',
      };

      errorHandler(error, mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(403);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: 'GHAS_NOT_ENABLED',
        })
      );
    });

    it('should use default retry-after when not provided in rate limit', () => {
      const error = {
        status: 403,
        message: 'rate limit exceeded',
        response: { headers: {} },
      };

      errorHandler(error, mockReq, mockRes, mockNext);

      const responseBody = mockRes.json.mock.calls[0][0];
      expect(responseBody.retryAfter).toBe(60);
    });
  });
});
