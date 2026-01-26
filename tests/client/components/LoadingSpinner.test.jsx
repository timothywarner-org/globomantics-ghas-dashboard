/**
 * LoadingSpinner Component Tests
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LoadingSpinner } from '../../../src/client/components/shared/LoadingSpinner.jsx';

describe('LoadingSpinner', () => {
  it('should render with default message', () => {
    render(<LoadingSpinner />);

    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('should render with custom message', () => {
    render(<LoadingSpinner message="Fetching data..." />);

    expect(screen.getByText('Fetching data...')).toBeInTheDocument();
  });

  it('should not show message when null', () => {
    render(<LoadingSpinner message={null} />);

    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
  });

  it('should not show message when empty string', () => {
    render(<LoadingSpinner message="" />);

    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
  });

  it('should render spinner icon', () => {
    const { container } = render(<LoadingSpinner />);

    // Check for the spinner SVG element (Loader2 icon)
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });

  it('should apply animation class to spinner', () => {
    const { container } = render(<LoadingSpinner />);

    const svg = container.querySelector('svg');
    const svgClass = svg.getAttribute('class') || '';
    expect(svgClass).toContain('animate-spin');
  });

  describe('size variants', () => {
    it('should render with small size', () => {
      const { container } = render(<LoadingSpinner size="small" />);

      const svg = container.querySelector('svg');
      const svgClass = svg.getAttribute('class') || '';
      expect(svgClass).toContain('w-6');
      expect(svgClass).toContain('h-6');
    });

    it('should render with default size', () => {
      const { container } = render(<LoadingSpinner size="default" />);

      const svg = container.querySelector('svg');
      const svgClass = svg.getAttribute('class') || '';
      expect(svgClass).toContain('w-10');
      expect(svgClass).toContain('h-10');
    });

    it('should render with large size', () => {
      const { container } = render(<LoadingSpinner size="large" />);

      const svg = container.querySelector('svg');
      const svgClass = svg.getAttribute('class') || '';
      expect(svgClass).toContain('w-16');
      expect(svgClass).toContain('h-16');
    });
  });

  it('should be centered in container', () => {
    const { container } = render(<LoadingSpinner />);

    const wrapper = container.firstChild;
    expect(wrapper.className).toContain('flex');
    expect(wrapper.className).toContain('items-center');
    expect(wrapper.className).toContain('justify-center');
  });
});
