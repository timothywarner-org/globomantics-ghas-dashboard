/**
 * ErrorBoundary Component Tests
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ErrorBoundary } from '../../../src/client/components/shared/ErrorBoundary.jsx';

// Component that throws an error
function BrokenComponent() {
  throw new Error('Test error message');
}

// Component that works normally
function WorkingComponent() {
  return <div data-testid="working">Working component</div>;
}

describe('ErrorBoundary', () => {
  // Store original console.error
  let originalError;

  beforeEach(() => {
    // Suppress error boundary console output during tests
    originalError = console.error;
    console.error = vi.fn();
  });

  afterEach(() => {
    console.error = originalError;
  });

  describe('when no error occurs', () => {
    it('should render children normally', () => {
      render(
        <ErrorBoundary>
          <WorkingComponent />
        </ErrorBoundary>
      );

      expect(screen.getByTestId('working')).toBeInTheDocument();
      expect(screen.getByText('Working component')).toBeInTheDocument();
    });

    it('should render multiple children', () => {
      render(
        <ErrorBoundary>
          <div>Child 1</div>
          <div>Child 2</div>
        </ErrorBoundary>
      );

      expect(screen.getByText('Child 1')).toBeInTheDocument();
      expect(screen.getByText('Child 2')).toBeInTheDocument();
    });
  });

  describe('when error occurs', () => {
    it('should catch errors and display fallback UI', () => {
      render(
        <ErrorBoundary>
          <BrokenComponent />
        </ErrorBoundary>
      );

      expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    });

    it('should display error message describing the issue', () => {
      render(
        <ErrorBoundary>
          <BrokenComponent />
        </ErrorBoundary>
      );

      expect(screen.getByText(/unexpected error occurred/i)).toBeInTheDocument();
    });

    it('should display reload button', () => {
      render(
        <ErrorBoundary>
          <BrokenComponent />
        </ErrorBoundary>
      );

      expect(screen.getByRole('button', { name: /reload page/i })).toBeInTheDocument();
    });

    it('should display alert icon', () => {
      const { container } = render(
        <ErrorBoundary>
          <BrokenComponent />
        </ErrorBoundary>
      );

      // Check for SVG icon (AlertTriangle)
      const svg = container.querySelector('svg');
      expect(svg).toBeInTheDocument();
    });

    it('should show error details in development mode', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';

      render(
        <ErrorBoundary>
          <BrokenComponent />
        </ErrorBoundary>
      );

      // In dev mode, error message should be visible
      expect(screen.getByText('Test error message')).toBeInTheDocument();

      process.env.NODE_ENV = originalEnv;
    });

    it('should NOT show error details in production mode', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';

      render(
        <ErrorBoundary>
          <BrokenComponent />
        </ErrorBoundary>
      );

      // In production, raw error message should not be directly visible
      // The error boundary shows "Something went wrong" instead
      expect(screen.queryByText('Test error message')).not.toBeInTheDocument();

      process.env.NODE_ENV = originalEnv;
    });

    it('should log error to console', () => {
      render(
        <ErrorBoundary>
          <BrokenComponent />
        </ErrorBoundary>
      );

      expect(console.error).toHaveBeenCalled();
    });
  });

  describe('reload functionality', () => {
    it('should call window.location.reload when reload button is clicked', () => {
      // Mock window.location.reload
      const reloadMock = vi.fn();
      const originalReload = window.location.reload;

      Object.defineProperty(window, 'location', {
        value: { reload: reloadMock },
        writable: true,
      });

      render(
        <ErrorBoundary>
          <BrokenComponent />
        </ErrorBoundary>
      );

      const reloadButton = screen.getByRole('button', { name: /reload page/i });
      fireEvent.click(reloadButton);

      expect(reloadMock).toHaveBeenCalledTimes(1);

      // Restore
      Object.defineProperty(window, 'location', {
        value: { reload: originalReload },
        writable: true,
      });
    });
  });

  describe('styling', () => {
    it('should render fallback UI centered on screen', () => {
      const { container } = render(
        <ErrorBoundary>
          <BrokenComponent />
        </ErrorBoundary>
      );

      const wrapper = container.firstChild;
      expect(wrapper.className).toContain('min-h-screen');
      expect(wrapper.className).toContain('flex');
      expect(wrapper.className).toContain('items-center');
      expect(wrapper.className).toContain('justify-center');
    });

    it('should have a card-like container for error message', () => {
      const { container } = render(
        <ErrorBoundary>
          <BrokenComponent />
        </ErrorBoundary>
      );

      const card = container.querySelector('.bg-white');
      expect(card).toBeInTheDocument();
      expect(card.className).toContain('rounded-lg');
      expect(card.className).toContain('shadow-lg');
    });

    it('should have a red icon container', () => {
      const { container } = render(
        <ErrorBoundary>
          <BrokenComponent />
        </ErrorBoundary>
      );

      const iconContainer = container.querySelector('.bg-red-100');
      expect(iconContainer).toBeInTheDocument();
    });
  });

  describe('state management', () => {
    it('should set hasError to true when error is caught', () => {
      // We can verify this by checking the fallback UI renders
      render(
        <ErrorBoundary>
          <BrokenComponent />
        </ErrorBoundary>
      );

      expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    });

    it('should capture error info', () => {
      render(
        <ErrorBoundary>
          <BrokenComponent />
        </ErrorBoundary>
      );

      // Error should be logged with error info
      expect(console.error).toHaveBeenCalledWith(
        'ErrorBoundary caught an error:',
        expect.any(Error),
        expect.anything()
      );
    });
  });
});
