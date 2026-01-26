/**
 * StatCard Component Tests
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { StatCard } from '../../../src/client/components/dashboard/StatCard.jsx';

describe('StatCard', () => {
  describe('basic rendering', () => {
    it('should render title', () => {
      render(<StatCard title="Total Alerts" value={42} />);

      expect(screen.getByText('Total Alerts')).toBeInTheDocument();
    });

    it('should render value', () => {
      render(<StatCard title="Total Alerts" value={42} />);

      expect(screen.getByText('42')).toBeInTheDocument();
    });

    it('should render string values', () => {
      render(<StatCard title="Status" value="Healthy" />);

      expect(screen.getByText('Healthy')).toBeInTheDocument();
    });

    it('should render subtitle when provided', () => {
      render(<StatCard title="Alerts" value={10} subtitle="+5 from yesterday" />);

      expect(screen.getByText('+5 from yesterday')).toBeInTheDocument();
    });

    it('should not render subtitle when not provided', () => {
      render(<StatCard title="Alerts" value={10} />);

      // Should only have title and value text
      const container = screen.getByText('Alerts').closest('div');
      expect(container).not.toHaveTextContent('subtitle');
    });
  });

  describe('icon rendering', () => {
    it('should render default icon (package)', () => {
      const { container } = render(<StatCard title="Test" value={1} />);

      const svg = container.querySelector('svg');
      expect(svg).toBeInTheDocument();
    });

    it('should render alert-triangle icon', () => {
      const { container } = render(<StatCard title="Alerts" value={5} icon="alert-triangle" />);

      const svg = container.querySelector('svg');
      expect(svg).toBeInTheDocument();
    });

    it('should render shield-alert icon', () => {
      const { container } = render(<StatCard title="Security" value={3} icon="shield-alert" />);

      const svg = container.querySelector('svg');
      expect(svg).toBeInTheDocument();
    });

    it('should render git-pull-request icon', () => {
      const { container } = render(<StatCard title="PRs" value={10} icon="git-pull-request" />);

      const svg = container.querySelector('svg');
      expect(svg).toBeInTheDocument();
    });

    it('should render check-circle icon', () => {
      const { container } = render(<StatCard title="Passed" value={50} icon="check-circle" />);

      const svg = container.querySelector('svg');
      expect(svg).toBeInTheDocument();
    });

    it('should fallback to package icon for unknown icon name', () => {
      const { container } = render(<StatCard title="Test" value={1} icon="unknown-icon" />);

      const svg = container.querySelector('svg');
      expect(svg).toBeInTheDocument();
    });
  });

  describe('variant styles', () => {
    it('should apply default variant styles', () => {
      const { container } = render(<StatCard title="Test" value={1} variant="default" />);

      const card = container.firstChild;
      expect(card.className).toContain('bg-white');
      expect(card.className).toContain('border-gray-200');
    });

    it('should apply success variant styles', () => {
      const { container } = render(<StatCard title="Test" value={1} variant="success" />);

      const card = container.firstChild;
      expect(card.className).toContain('bg-green-50');
      expect(card.className).toContain('border-green-200');
    });

    it('should apply warning variant styles', () => {
      const { container } = render(<StatCard title="Test" value={1} variant="warning" />);

      const card = container.firstChild;
      expect(card.className).toContain('bg-yellow-50');
      expect(card.className).toContain('border-yellow-200');
    });

    it('should apply danger variant styles', () => {
      const { container } = render(<StatCard title="Test" value={1} variant="danger" />);

      const card = container.firstChild;
      expect(card.className).toContain('bg-red-50');
      expect(card.className).toContain('border-red-200');
    });

    it('should apply info variant styles', () => {
      const { container } = render(<StatCard title="Test" value={1} variant="info" />);

      const card = container.firstChild;
      expect(card.className).toContain('bg-blue-50');
      expect(card.className).toContain('border-blue-200');
    });

    it('should fallback to default for unknown variant', () => {
      const { container } = render(<StatCard title="Test" value={1} variant="unknown" />);

      const card = container.firstChild;
      expect(card.className).toContain('bg-white');
    });
  });

  describe('trend indicator', () => {
    it('should show trending up icon when trend is up', () => {
      const { container } = render(
        <StatCard title="Test" value={1} subtitle="Trend" trend="up" />
      );

      const svgs = container.querySelectorAll('svg');
      // Should have main icon + trend icon
      expect(svgs.length).toBeGreaterThanOrEqual(2);
    });

    it('should show trending down icon when trend is down', () => {
      const { container } = render(
        <StatCard title="Test" value={1} subtitle="Trend" trend="down" />
      );

      const svgs = container.querySelectorAll('svg');
      // Should have main icon + trend icon
      expect(svgs.length).toBeGreaterThanOrEqual(2);
    });

    it('should not show trend icon when no trend specified', () => {
      const { container } = render(
        <StatCard title="Test" value={1} subtitle="No trend" />
      );

      const svgs = container.querySelectorAll('svg');
      // Should only have main icon
      expect(svgs.length).toBe(1);
    });
  });

  describe('click handling', () => {
    it('should call onClick when clicked', () => {
      const handleClick = vi.fn();
      render(<StatCard title="Test" value={1} onClick={handleClick} />);

      const card = screen.getByText('Test').closest('div').parentElement;
      fireEvent.click(card);

      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('should add cursor-pointer class when clickable', () => {
      const { container } = render(<StatCard title="Test" value={1} onClick={() => {}} />);

      const card = container.firstChild;
      expect(card.className).toContain('cursor-pointer');
    });

    it('should add hover shadow when clickable', () => {
      const { container } = render(<StatCard title="Test" value={1} onClick={() => {}} />);

      const card = container.firstChild;
      expect(card.className).toContain('hover:shadow-md');
    });

    it('should not add cursor-pointer when not clickable', () => {
      const { container } = render(<StatCard title="Test" value={1} />);

      const card = container.firstChild;
      expect(card.className).not.toContain('cursor-pointer');
    });
  });

  describe('layout', () => {
    it('should have padding', () => {
      const { container } = render(<StatCard title="Test" value={1} />);

      const card = container.firstChild;
      expect(card.className).toContain('p-6');
    });

    it('should have rounded corners', () => {
      const { container } = render(<StatCard title="Test" value={1} />);

      const card = container.firstChild;
      expect(card.className).toContain('rounded-lg');
    });

    it('should have border', () => {
      const { container } = render(<StatCard title="Test" value={1} />);

      const card = container.firstChild;
      expect(card.className).toContain('border-2');
    });

    it('should display large value text', () => {
      const { container } = render(<StatCard title="Test" value={999} />);

      const valueElement = screen.getByText('999');
      expect(valueElement.className).toContain('text-3xl');
      expect(valueElement.className).toContain('font-bold');
    });
  });
});
