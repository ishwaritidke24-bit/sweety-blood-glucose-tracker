import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Plus,
  User,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useSweety } from '../context/SweetyContext';
import './AppLayout.css';

export function AppLayout() {
  const { user, logout } = useSweety();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="app-shell">
      {/* Desktop Sidebar */}
      <aside className="sidebar" aria-label="Main navigation">
        <div className="sidebar__top">
          <div className="sidebar__brand">
            <BrandLogo />
          </div>

          <nav className="sidebar__nav">
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
              }
            >
              <LayoutDashboard size={20} />
              <span>Overview</span>
            </NavLink>

            <NavLink
              to="/readings"
              end
              className={({ isActive }) =>
                `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
              }
            >
              <ClipboardList size={20} />
              <span>My Readings</span>
            </NavLink>

            <NavLink
              to="/reports"
              className={({ isActive }) =>
                `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
              }
            >
              <BarChart3 size={20} />
              <span>Reports</span>
            </NavLink>
          </nav>
        </div>

        <div className="sidebar__footer">
          <div className="sidebar__profile">
            <div className="sidebar__avatar" aria-hidden="true">
              <User size={18} />
            </div>
            <div className="sidebar__profile-info">
              <p className="sidebar__profile-name">
                {user?.fullName || 'Guest'}
              </p>
              <p className="sidebar__profile-email">
                {user?.email || 'Not signed in'}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="sidebar__logout"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="mobile-header">
        <BrandLogo />
        <div className="mobile-header__actions">
          <button
            type="button"
            className="mobile-header__logout"
            onClick={handleLogout}
            aria-label="Log out"
          >
            <LogOut size={18} />
            <span>Log out</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="app-main">
        <div className="app-content">
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-nav" aria-label="Mobile navigation">
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `mobile-nav__link ${isActive ? 'mobile-nav__link--active' : ''}`
          }
        >
          <LayoutDashboard size={20} />
          <span>Overview</span>
        </NavLink>

        <NavLink
          to="/readings"
          end
          className={({ isActive }) =>
            `mobile-nav__link ${isActive ? 'mobile-nav__link--active' : ''}`
          }
        >
          <ClipboardList size={20} />
          <span>Readings</span>
        </NavLink>

        <NavLink
          to="/readings/new"
          className={({ isActive }) =>
            `mobile-nav__link mobile-nav__link--add ${
              isActive ? 'mobile-nav__link--active' : ''
            }`
          }
        >
          <Plus size={20} />
          <span>Add</span>
        </NavLink>

        <NavLink
          to="/reports"
          className={({ isActive }) =>
            `mobile-nav__link ${isActive ? 'mobile-nav__link--active' : ''}`
          }
        >
          <BarChart3 size={20} />
          <span>Reports</span>
        </NavLink>
      </nav>
    </div>
  );
}
