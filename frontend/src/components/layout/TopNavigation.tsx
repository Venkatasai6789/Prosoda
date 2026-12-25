import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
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
import ProsodaLogo from '../ui/ProsodaLogo';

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
      {/* Left Brand Lockup: Prosoda Concept C Squircle Mark + Wordmark */}
      <Link to="/" className="brand-area no-underline focus:outline-none">
        <ProsodaLogo size={36} subtitle="Clinical Speech Screening" />
      </Link>

      {/* Center Horizontal Pill Navigation Bar (Navy active pill on ice mist track) */}
      <nav className="desktop-nav" aria-label="Main Navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={14} strokeWidth={1.9} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Right Hardware Telemetry Capsule */}
      <div className="nav-desktop-right">
        <HardwareStatusCapsule />
      </div>

      {/* Mobile Menu Toggle */}
      <button
        type="button"
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        className="mobile-menu-toggle"
        aria-label={mobileMenuOpen ? 'Close Menu' : 'Open Menu'}
      >
        {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Mobile Navigation Dropdown */}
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
                className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={16} strokeWidth={1.9} />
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
