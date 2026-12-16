import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  BarChart2,
  Menu,
  X,
  Mic,
} from 'lucide-react';
import HardwareStatusCapsule from './HardwareStatusCapsule';

interface NavItem {
  label: string;
  path: string;
  icon: React.ElementType;
}

const navItems: NavItem[] = [
  {
    label: 'Dashboard',
    path: '/',
    icon: LayoutDashboard,
  },
  {
    label: 'Patients',
    path: '/patients',
    icon: Users,
  },
  {
    label: 'Assessments',
    path: '/assessments',
    icon: ClipboardList,
  },
  {
    label: 'Recorder',
    path: '/recorder',
    icon: Mic,
  },
  {
    label: 'Reports',
    path: '/reports',
    icon: BarChart2,
  },
];

export const TopNavigation: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="top-navigation">
      {/* Brand area: Minimalist acoustic soundmark + Aprixia typography */}
      <div className="brand-area">
        <div className="brand-icon-symbol" aria-hidden="true">
          {/* Stylized speech acoustic bar glyph */}
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          >
            <path d="M5 10v4" />
            <path d="M9 6v12" />
            <path d="M13 3v18" />
            <path d="M17 7v10" />
            <path d="M21 11v2" />
          </svg>
        </div>

        <div className="brand-text">
          <h2>Aprixia</h2>
          <span>Childhood Apraxia Screening</span>
        </div>
      </div>

      {/* Center Navigation: Swiss-inspired pill navigation */}
      <nav className="desktop-nav" aria-label="Main Navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `nav-item ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={14} strokeWidth={1.8} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Right Hardware Telemetry: Sleek non-bubble status capsule */}
      <div className="nav-desktop-right">
        <HardwareStatusCapsule />
      </div>

      {/* Mobile Menu Toggle Button */}
      <button
        type="button"
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        className="mobile-menu-toggle"
        aria-label={mobileMenuOpen ? 'Close Menu' : 'Open Menu'}
      >
        {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Mobile Dropdown Panel */}
      {mobileMenuOpen && (
        <div className="mobile-menu-dropdown">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `mobile-nav-link ${isActive ? 'active' : ''}`
                }
              >
                <Icon size={16} strokeWidth={1.8} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      )}
    </header>
  );
};

export default TopNavigation;
