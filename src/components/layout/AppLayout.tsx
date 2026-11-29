import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/stores/uiStore';
import { useAuthStore } from '@/stores/authStore';
import { Sidebar } from './Sidebar';
import { MobileNav } from './MobileNav';
import { Topbar } from './Topbar';
import { AmbientBackground, PageTransition } from '@/components/animations';
import {
  LayoutDashboard,
  Search,
  Users,
  MessageCircle,
  Calendar,
  Globe,
  Bell,
  User,
  Settings,
  LogOut,
  X,
} from 'lucide-react';

const drawerNavItems = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Discover', path: '/discover', icon: Search },
  { label: 'Connections', path: '/connections', icon: Users },
  { label: 'Messages', path: '/messages', icon: MessageCircle },
  { label: 'Activities', path: '/activities', icon: Calendar },
  { label: 'Communities', path: '/communities', icon: Globe },
  { label: 'Notifications', path: '/notifications', icon: Bell },
  { label: 'Profile', path: '/profile', icon: User },
  { label: 'Settings', path: '/settings', icon: Settings },
];

export const AppLayout: React.FC = () => {
  const { sidebarCollapsed, mobileMenuOpen, setMobileMenuOpen } = useUIStore();
  const { signOut } = useAuthStore();

  return (
    <div className="min-h-screen bg-black text-text-primary relative overflow-x-hidden">
      <AmbientBackground />

      {/* Sidebar - Desktop */}
      <Sidebar />

      {/* Mobile Slide-Over Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/80 backdrop-blur-md animate-fade-in"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-72 h-full glass-strong border-r border-[rgba(245,239,226,0.14)] flex flex-col p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[rgba(245,239,226,0.1)]">
              <span className="text-xl font-medium tracking-[-0.02em] text-[#f5efe2]">
                RoomSync
              </span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-text-tertiary hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto">
              {drawerNavItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all',
                      isActive
                        ? 'bg-gold-primary/15 text-gold-primary'
                        : 'text-text-secondary hover:text-white hover:bg-dark-hover'
                    )
                  }
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>

            <div className="pt-3 border-t border-dark-border/60">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  signOut();
                }}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium w-full text-text-secondary hover:text-error hover:bg-error/10 transition-colors"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div
        className={cn(
          'transition-all duration-300 relative z-10 min-w-0',
          'lg:ml-[260px]',
          sidebarCollapsed && 'lg:ml-[72px]'
        )}
      >
        {/* Topbar */}
        <Topbar />

        {/* Page Content */}
        <main className="p-4 lg:p-6 pb-20 lg:pb-6 min-h-[calc(100vh-4rem)] min-w-0">
          <div className="max-w-7xl mx-auto w-full min-w-0">
            <PageTransition>
              <Outlet />
            </PageTransition>
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileNav />
    </div>
  );
};
