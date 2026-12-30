import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BookHeart,
  CalendarDays,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShoppingBasket,
  User,
  X,
} from 'lucide-react';
import Logo from '../common/Logo';
import { useAuth } from '../../context/AuthContext';
import {
  animatePageTransition,
  gsap,
  isSmallScreen,
  prefersReducedMotion,
} from '../../utils/animations';

const SIDEBAR_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/recipes', label: 'My Recipes', icon: BookHeart },
  { to: '/dashboard/meal-planner', label: 'Meal Planner', icon: CalendarDays },
  { to: '/dashboard/shopping-list', label: 'Shopping List', icon: ShoppingBasket },
  { to: '/dashboard/profile', label: 'Profile', icon: User },
  { to: '/dashboard/settings', label: 'Settings', icon: Settings },
];

const PAGE_TITLES = {
  '/dashboard': 'Dashboard Overview',
  '/dashboard/recipes': 'My Recipes',
  '/dashboard/meal-planner': 'Meal Planner',
  '/dashboard/shopping-list': 'Shopping List',
  '/dashboard/profile': 'Profile',
  '/dashboard/settings': 'Settings',
};

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, profile, signOut } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const sidebarRef = useRef(null);
  const contentRef = useRef(null);

  const pageTitle = PAGE_TITLES[pathname] || 'Dashboard';

  const displayName =
    profile?.display_name ||
    user?.user_metadata?.display_name ||
    user?.email?.split('@')[0] ||
    'Flavorly Cook';

  const initials =
    displayName
      .trim()
      .split(/\s+/)
      .map((p) => p[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'FL';

  const handleLogout = async () => {
    await signOut();
    navigate('/', { replace: true });
  };

  useEffect(() => {
    if (prefersReducedMotion() || isSmallScreen(900) || !sidebarRef.current) {
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.from('.dashboard-nav-link', {
        x: -14,
        opacity: 0,
        duration: 0.45,
        stagger: 0.045,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    }, sidebarRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion() || !contentRef.current) return undefined;

    const ctx = gsap.context(() => {
      animatePageTransition(contentRef.current);
    }, contentRef);

    return () => ctx.revert();
  }, [pathname]);

  return (
    <div className="dashboard-shell">
      <div
        className={`dashboard-backdrop ${sidebarOpen ? 'is-open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside
        ref={sidebarRef}
        className={`dashboard-sidebar ${sidebarOpen ? 'is-open' : ''}`}
      >
        <div className="dashboard-sidebar-top">
          <Logo light />
          <button
            type="button"
            className="dashboard-sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="dashboard-nav" aria-label="Dashboard navigation">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `dashboard-nav-link ${isActive ? 'active' : ''}`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="dashboard-sidebar-footer">
          <Link
            to="/"
            onClick={() => setSidebarOpen(false)}
            className="dashboard-nav-link"
          >
            <Home size={18} />
            <span>Back to Website</span>
          </Link>
          <button type="button" onClick={handleLogout} className="dashboard-nav-link" style={{ width: '100%', textAlign: 'left' }}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="dashboard-topbar-left">
            <button
              type="button"
              className="dashboard-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={20} />
            </button>
            <h1 className="dashboard-topbar-title">{pageTitle}</h1>
          </div>

          <Link to="/dashboard/profile" className="dashboard-user-pill">
            <span className="dashboard-avatar">{initials}</span>
            <span>{displayName}</span>
          </Link>
        </header>

        <main ref={contentRef} className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
