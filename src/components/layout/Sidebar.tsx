import { NavLink, useLocation } from 'react-router-dom';
import {
  BookOpen,
  BrainCircuit,
  CandlestickChart,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  MessageSquare,
  Moon,
  Newspaper,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Logo } from '../common/Logo';

const PRIMARY_NAV = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, exact: true },
  { to: '/analysis', label: 'Stock Analysis', icon: CandlestickChart },
  { to: '/prediction', label: 'Stock Prediction', icon: BrainCircuit },
  { to: '/news', label: 'News & Sentiment', icon: Newspaper },
  { to: '/chatbot', label: 'AI Chatbot', icon: MessageSquare },
  { to: '/help', label: 'Help & Tutorials', icon: BookOpen },
];

export function Sidebar() {
  const {
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileMenuOpen,
    setMobileMenuOpen,
    settings,
    toggleTheme,
  } = useApp();
  const location = useLocation();

  const isActivePath = (to: string, exact?: boolean) => {
    if (exact) return location.pathname === '/';
    return location.pathname === to || location.pathname.startsWith(`${to}/`);
  };

  const renderNavContent = (isMobile = false) => {
    const collapsed = isMobile ? false : sidebarCollapsed;

    return (
      <div className="flex h-full flex-col bg-bg-sidebar border-r border-border-subtle">
        {/* Top Branding */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-border-subtle shrink-0">
          <NavLink
            to="/"
            onClick={() => isMobile && setMobileMenuOpen(false)}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary rounded-lg"
          >
            <Logo collapsed={collapsed} />
          </NavLink>

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="rounded-lg p-1.5 text-text-secondary hover:bg-bg-elevated hover:text-text-primary transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="rounded-lg p-1.5 text-text-secondary hover:bg-bg-elevated hover:text-text-primary transition-colors"
            >
              {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Main navigation">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const active = isActivePath(item.to, item.exact);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => isMobile && setMobileMenuOpen(false)}
                title={collapsed ? item.label : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-accent-primary/14 text-accent-primary'
                    : 'text-text-secondary hover:bg-bg-elevated/70 hover:text-text-primary'
                } ${collapsed ? 'justify-center px-2' : ''}`}
              >
                <Icon className={`h-4.5 w-4.5 shrink-0 ${active ? 'text-accent-primary' : ''}`} />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Controls */}
        <div className="border-t border-border-subtle px-3 py-3 space-y-1 shrink-0">
          <NavLink
            to="/settings"
            onClick={() => isMobile && setMobileMenuOpen(false)}
            title={collapsed ? 'Settings' : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
              isActivePath('/settings')
                ? 'bg-accent-primary/14 text-accent-primary'
                : 'text-text-secondary hover:bg-bg-elevated/70 hover:text-text-primary'
            } ${collapsed ? 'justify-center px-2' : ''}`}
          >
            <Settings className="h-4.5 w-4.5 shrink-0" />
            {!collapsed && <span>Settings</span>}
          </NavLink>

          <button
            type="button"
            onClick={toggleTheme}
            title={collapsed ? `Switch to ${settings.theme === 'dark' ? 'light' : 'dark'} mode` : undefined}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-text-secondary hover:bg-bg-elevated/70 hover:text-text-primary transition-colors whitespace-nowrap ${
              collapsed ? 'justify-center px-2' : ''
            }`}
          >
            {settings.theme === 'dark' ? (
              <Sun className="h-4.5 w-4.5 shrink-0" />
            ) : (
              <Moon className="h-4.5 w-4.5 shrink-0" />
            )}
            {!collapsed && <span>{settings.theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
          </button>

          {/* User Profile */}
          <NavLink
            to="/settings"
            onClick={() => isMobile && setMobileMenuOpen(false)}
            className={`mt-2 flex items-center gap-3 rounded-lg border border-border-subtle bg-bg-card/60 px-2.5 py-2 hover:bg-bg-elevated/60 transition-colors ${
              collapsed ? 'justify-center px-1.5' : ''
            }`}
            title={collapsed ? 'Market Analyst · Analytics Workspace' : undefined}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-accent-primary/15 text-xs font-semibold text-accent-primary">
              MA
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-text-primary truncate">Market Analyst</p>
                <p className="text-[11px] text-text-muted truncate">Analytics Workspace</p>
              </div>
            )}
          </NavLink>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Fixed Collapsible Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-[width] duration-200 ease-out ${
          sidebarCollapsed ? 'w-[72px]' : 'w-[244px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderNavContent(false)}</div>
      </aside>

      {/* Mobile Slide-Out Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-64 max-w-[80vw] h-full z-10">{renderNavContent(true)}</div>
        </div>
      )}
    </>
  );
}
