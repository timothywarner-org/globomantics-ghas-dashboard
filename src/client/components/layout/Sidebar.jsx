/**
 * Sidebar Component
 *
 * Left navigation sidebar with Globomantics branding and navigation links.
 */

import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  GitPullRequest,
  Shield,
  BookOpen,
  ExternalLink
} from 'lucide-react';

const navItems = [
  {
    to: '/dashboard',
    icon: LayoutDashboard,
    label: 'Dashboard',
    description: 'Security overview',
  },
  {
    to: '/dependencies',
    icon: Package,
    label: 'Dependencies',
    description: 'Package analysis',
  },
  {
    to: '/pull-requests',
    icon: GitPullRequest,
    label: 'Pull Requests',
    description: 'Security PRs',
  },
];

const externalLinks = [
  {
    href: 'https://docs.github.com/en/code-security',
    icon: Shield,
    label: 'GHAS Docs',
  },
  {
    href: 'https://ghcertified.com',
    icon: BookOpen,
    label: 'GH-500 Exam',
  },
];

export function Sidebar() {
  return (
    <aside className="w-64 bg-globo-dark border-r border-globo-primary/20 fixed left-0 top-[65px] bottom-0 overflow-y-auto">
      <nav className="p-4">
        {/* Main Navigation */}
        <div className="mb-6">
          <h3 className="px-3 text-xs font-semibold text-globo-text-medium uppercase tracking-wider mb-2">
            Navigation
          </h3>
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-globo-primary text-white'
                        : 'text-globo-accent hover:bg-globo-primary/20'
                    }`
                  }
                >
                  <item.icon className="w-5 h-5" />
                  <div>
                    <div className="font-medium">{item.label}</div>
                    <div className={`text-xs opacity-70`}>
                      {item.description}
                    </div>
                  </div>
                </NavLink>
              </li>
            ))}
          </ul>
        </div>

        {/* External Resources */}
        <div className="mb-6">
          <h3 className="px-3 text-xs font-semibold text-globo-text-medium uppercase tracking-wider mb-2">
            Resources
          </h3>
          <ul className="space-y-1">
            {externalLinks.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-globo-accent hover:bg-globo-primary/20 transition-colors"
                >
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                  <ExternalLink className="w-4 h-4 ml-auto opacity-50" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Domain Weights Info */}
        <div className="px-3 py-4 bg-globo-primary/10 border border-globo-primary/30 rounded-lg">
          <h4 className="font-semibold text-globo-primary text-sm mb-2">
            GH-500 Domain Weights
          </h4>
          <ul className="text-xs text-globo-accent space-y-1">
            <li className="flex justify-between">
              <span>D1: GHAS Features</span>
              <span className="font-medium text-globo-primary">15%</span>
            </li>
            <li className="flex justify-between">
              <span>D2: Secret Scanning</span>
              <span className="font-medium text-globo-primary">15%</span>
            </li>
            <li className="flex justify-between font-bold">
              <span>D3: Dependabot</span>
              <span className="text-globo-primary">35%</span>
            </li>
            <li className="flex justify-between">
              <span>D4: CodeQL</span>
              <span className="font-medium text-globo-primary">25%</span>
            </li>
            <li className="flex justify-between">
              <span>D5: Best Practices</span>
              <span className="font-medium text-globo-primary">10%</span>
            </li>
          </ul>
        </div>

        {/* Globomantics Branding Footer */}
        <div className="mt-6 pt-4 border-t border-globo-primary/20">
          <div className="flex items-center gap-2 px-3">
            <img
              src="/globomantics-logo-bug-white.png"
              alt="Globomantics"
              className="w-6 h-6 opacity-50"
            />
            <span className="text-xs text-globo-text-medium">Globomantics Robotics</span>
          </div>
        </div>
      </nav>
    </aside>
  );
}
