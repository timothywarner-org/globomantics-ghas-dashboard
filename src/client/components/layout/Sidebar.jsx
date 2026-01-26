/**
 * Sidebar Component
 *
 * Left navigation sidebar with main navigation links.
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
    <aside className="w-64 bg-white border-r border-gray-200 fixed left-0 top-[73px] bottom-0 overflow-y-auto">
      <nav className="p-4">
        {/* Main Navigation */}
        <div className="mb-6">
          <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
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
                        : 'text-gray-700 hover:bg-gray-100'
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
          <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
            Resources
          </h3>
          <ul className="space-y-1">
            {externalLinks.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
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
        <div className="px-3 py-4 bg-blue-50 rounded-lg">
          <h4 className="font-semibold text-blue-800 text-sm mb-2">
            GH-500 Domain Weights
          </h4>
          <ul className="text-xs text-blue-700 space-y-1">
            <li className="flex justify-between">
              <span>D1: GHAS Features</span>
              <span className="font-medium">15%</span>
            </li>
            <li className="flex justify-between">
              <span>D2: Secret Scanning</span>
              <span className="font-medium">15%</span>
            </li>
            <li className="flex justify-between font-bold">
              <span>D3: Dependabot</span>
              <span>35%</span>
            </li>
            <li className="flex justify-between">
              <span>D4: CodeQL</span>
              <span className="font-medium">25%</span>
            </li>
            <li className="flex justify-between">
              <span>D5: Best Practices</span>
              <span className="font-medium">10%</span>
            </li>
          </ul>
        </div>
      </nav>
    </aside>
  );
}
