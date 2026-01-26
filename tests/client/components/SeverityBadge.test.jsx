/**
 * SeverityBadge Component Tests
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SeverityBadge } from '../../../src/client/components/shared/SeverityBadge.jsx';

describe('SeverityBadge', () => {
  describe('severity levels', () => {
    it('should render critical severity', () => {
      render(<SeverityBadge severity="critical" />);

      expect(screen.getByText('Critical')).toBeInTheDocument();
    });

    it('should render high severity', () => {
      render(<SeverityBadge severity="high" />);

      expect(screen.getByText('High')).toBeInTheDocument();
    });

    it('should render medium severity', () => {
      render(<SeverityBadge severity="medium" />);

      expect(screen.getByText('Medium')).toBeInTheDocument();
    });

    it('should render low severity', () => {
      render(<SeverityBadge severity="low" />);

      expect(screen.getByText('Low')).toBeInTheDocument();
    });

    it('should render unknown severity for undefined', () => {
      render(<SeverityBadge severity={undefined} />);

      expect(screen.getByText('Unknown')).toBeInTheDocument();
    });

    it('should render unknown severity for null', () => {
      render(<SeverityBadge severity={null} />);

      expect(screen.getByText('Unknown')).toBeInTheDocument();
    });

    it('should handle case-insensitive severity', () => {
      render(<SeverityBadge severity="CRITICAL" />);

      expect(screen.getByText('Critical')).toBeInTheDocument();
    });

    it('should handle mixed case severity', () => {
      render(<SeverityBadge severity="HiGh" />);

      expect(screen.getByText('High')).toBeInTheDocument();
    });
  });

  describe('color classes', () => {
    it('should apply red classes for critical', () => {
      const { container } = render(<SeverityBadge severity="critical" />);

      const badge = container.querySelector('span');
      expect(badge.className).toContain('bg-red-100');
      expect(badge.className).toContain('text-red-800');
    });

    it('should apply orange classes for high', () => {
      const { container } = render(<SeverityBadge severity="high" />);

      const badge = container.querySelector('span');
      expect(badge.className).toContain('bg-orange-100');
      expect(badge.className).toContain('text-orange-800');
    });

    it('should apply amber classes for medium', () => {
      const { container } = render(<SeverityBadge severity="medium" />);

      const badge = container.querySelector('span');
      expect(badge.className).toContain('bg-amber-100');
      expect(badge.className).toContain('text-amber-800');
    });

    it('should apply blue classes for low', () => {
      const { container } = render(<SeverityBadge severity="low" />);

      const badge = container.querySelector('span');
      expect(badge.className).toContain('bg-blue-100');
      expect(badge.className).toContain('text-blue-800');
    });

    it('should apply gray classes for unknown', () => {
      const { container } = render(<SeverityBadge severity="unknown" />);

      const badge = container.querySelector('span');
      expect(badge.className).toContain('bg-gray-100');
      expect(badge.className).toContain('text-gray-800');
    });
  });

  describe('icon display', () => {
    it('should show icon by default', () => {
      const { container } = render(<SeverityBadge severity="critical" />);

      const svg = container.querySelector('svg');
      expect(svg).toBeInTheDocument();
    });

    it('should hide icon when showIcon is false', () => {
      const { container } = render(<SeverityBadge severity="critical" showIcon={false} />);

      const svg = container.querySelector('svg');
      expect(svg).not.toBeInTheDocument();
    });

    it('should show icon when showIcon is true', () => {
      const { container } = render(<SeverityBadge severity="critical" showIcon={true} />);

      const svg = container.querySelector('svg');
      expect(svg).toBeInTheDocument();
    });
  });

  describe('label display', () => {
    it('should show label by default', () => {
      render(<SeverityBadge severity="high" />);

      expect(screen.getByText('High')).toBeInTheDocument();
    });

    it('should hide label when showLabel is false', () => {
      render(<SeverityBadge severity="high" showLabel={false} />);

      expect(screen.queryByText('High')).not.toBeInTheDocument();
    });

    it('should show label when showLabel is true', () => {
      render(<SeverityBadge severity="high" showLabel={true} />);

      expect(screen.getByText('High')).toBeInTheDocument();
    });
  });

  describe('size variants', () => {
    it('should apply small size classes', () => {
      const { container } = render(<SeverityBadge severity="critical" size="small" />);

      const badge = container.querySelector('span');
      expect(badge.className).toContain('px-2');
      expect(badge.className).toContain('py-0.5');
      expect(badge.className).toContain('text-xs');

      const svg = container.querySelector('svg');
      const svgClass = svg.getAttribute('class') || '';
      expect(svgClass).toContain('w-3');
      expect(svgClass).toContain('h-3');
    });

    it('should apply default size classes', () => {
      const { container } = render(<SeverityBadge severity="critical" size="default" />);

      const badge = container.querySelector('span');
      expect(badge.className).toContain('px-2.5');
      expect(badge.className).toContain('py-1');
      expect(badge.className).toContain('text-sm');

      const svg = container.querySelector('svg');
      const svgClass = svg.getAttribute('class') || '';
      expect(svgClass).toContain('w-4');
      expect(svgClass).toContain('h-4');
    });

    it('should apply large size classes', () => {
      const { container } = render(<SeverityBadge severity="critical" size="large" />);

      const badge = container.querySelector('span');
      expect(badge.className).toContain('px-3');
      expect(badge.className).toContain('py-1.5');
      expect(badge.className).toContain('text-base');

      const svg = container.querySelector('svg');
      const svgClass = svg.getAttribute('class') || '';
      expect(svgClass).toContain('w-5');
      expect(svgClass).toContain('h-5');
    });
  });

  describe('accessibility', () => {
    it('should have title attribute with severity', () => {
      const { container } = render(<SeverityBadge severity="critical" />);

      const badge = container.querySelector('span');
      expect(badge.getAttribute('title')).toBe('Severity: Critical');
    });

    it('should render as inline-flex for proper alignment', () => {
      const { container } = render(<SeverityBadge severity="high" />);

      const badge = container.querySelector('span');
      expect(badge.className).toContain('inline-flex');
    });
  });
});
