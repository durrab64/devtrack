import {
  BarChart3,
  CalendarClock,
  CalendarDays,
  FolderKanban,
  Gauge,
  GraduationCap,
  LayoutDashboard,
  ListTodo,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { getTodayTasks } from '../../utils/tasks';
import { IconButton } from '../common/Button';
import { Logo } from '../common/Logo';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
  badge?: number;
}

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const { tasks, preferences, updatePreferences } = useApp();
  const collapsed = preferences.sidebarCollapsed;

  const todayCount = getTodayTasks(tasks).filter(
    (task) => task.status !== 'completed',
  ).length;

  const workspaceNav: NavItem[] = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/tasks', label: 'My Tasks', icon: ListTodo },
    { to: '/today', label: 'Today', icon: CalendarDays, badge: todayCount },
    { to: '/upcoming', label: 'Upcoming', icon: CalendarClock },
  ];

  const planningNav: NavItem[] = [
    { to: '/projects', label: 'Projects', icon: FolderKanban },
    { to: '/roadmap', label: 'Learning Roadmap', icon: GraduationCap },
    { to: '/skills', label: 'Skills Tracker', icon: Gauge },
  ];

  const insightsNav: NavItem[] = [
    { to: '/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  const displayName = preferences.displayName.trim() || 'Developer';
  const initials =
    displayName
      .split(/\s+/)
      .map((part) => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'D';

  function renderNavItem(item: NavItem) {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.end}
        className={({ isActive }) =>
          `sidebar__link${isActive ? ' is-active' : ''}`
        }
        onClick={onCloseMobile}
        title={item.label}
        aria-label={item.label}
      >
        <Icon size={19} className="sidebar__link-icon" aria-hidden="true" />
        <span className="sidebar__link-label">{item.label}</span>
        {item.badge !== undefined && item.badge > 0 && (
          <span className="sidebar__link-badge">{item.badge}</span>
        )}
      </NavLink>
    );
  }

  return (
    <aside
      id="app-sidebar"
      className={[
        'sidebar',
        collapsed ? 'sidebar--collapsed' : '',
        mobileOpen ? 'sidebar--mobile-open' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      aria-label="Main navigation"
    >
      <div className="sidebar__brand">
        <Link
          to="/"
          className="sidebar__brand-link"
          onClick={onCloseMobile}
          aria-label="DevTrack dashboard"
        >
          <Logo size={34} />
          <span className="sidebar__brand-text">
            Dev<span className="sidebar__brand-accent">Track</span>
          </span>
        </Link>

        <IconButton
          label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="sidebar__collapse"
          onClick={() =>
            updatePreferences({ sidebarCollapsed: !collapsed })
          }
        >
          {collapsed ? (
            <PanelLeftOpen size={18} />
          ) : (
            <PanelLeftClose size={18} />
          )}
        </IconButton>

        <IconButton
          label="Close navigation"
          className="sidebar__close"
          onClick={onCloseMobile}
        >
          <X size={18} />
        </IconButton>
      </div>

      <nav className="sidebar__nav" aria-label="Primary">
        <p className="sidebar__section-label">Workspace</p>
        {workspaceNav.map(renderNavItem)}

        <p className="sidebar__section-label">Planning</p>
        {planningNav.map(renderNavItem)}

        <p className="sidebar__section-label">Insights</p>
        {insightsNav.map(renderNavItem)}
      </nav>

      <div className="sidebar__footer">
        <Link
          to="/settings"
          className="sidebar__profile"
          onClick={onCloseMobile}
          title="Open settings"
        >
          <span className="sidebar__avatar" aria-hidden="true">
            {initials}
          </span>
          <span className="sidebar__profile-text">
            <span className="sidebar__profile-name">{displayName}</span>
            <span className="sidebar__profile-role">Local workspace</span>
          </span>
        </Link>
      </div>
    </aside>
  );
}
