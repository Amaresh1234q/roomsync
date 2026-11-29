import React, { useRef, useEffect, useMemo } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/stores/uiStore';
import { useAuthStore } from '@/stores/authStore';
import { useChatStore } from '@/stores/chatStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { NotificationDot } from '@/components/ui';
import gsap from 'gsap';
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
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const bottomNavItems = [
  { label: 'Profile', path: '/profile', icon: User },
  { label: 'Settings', path: '/settings', icon: Settings },
];

export const Sidebar: React.FC = () => {
  const { sidebarCollapsed, toggleSidebarCollapse } = useUIStore();
  const { signOut } = useAuthStore();
  const { conversations } = useChatStore();
  const { notifications } = useNotificationStore();
  const sidebarRef = useRef<HTMLElement>(null);
  const location = useLocation();

  const unreadMessages = useMemo(
    () => conversations.reduce((acc, c) => acc + c.unreadCount, 0),
    [conversations]
  );

  const unreadNotifications = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  const mainNavItems = useMemo(
    () => [
      { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { label: 'Discover', path: '/discover', icon: Search },
      { label: 'Connections', path: '/connections', icon: Users },
      { label: 'Messages', path: '/messages', icon: MessageCircle, badge: unreadMessages },
      { label: 'Activities', path: '/activities', icon: Calendar },
      { label: 'Communities', path: '/communities', icon: Globe },
      { label: 'Notifications', path: '/notifications', icon: Bell, badge: unreadNotifications },
    ],
    [unreadMessages, unreadNotifications]
  );

  useEffect(() => {
    const el = sidebarRef.current;
    if (!el) return;
    gsap.fromTo(
      el,
      { x: -20, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.5, ease: 'power3.out' }
    );
  }, []);

  return (
    <aside
      ref={sidebarRef}
      className={cn(
        'fixed left-0 top-0 h-screen z-40',
        'glass-strong flex flex-col',
        'transition-all duration-300 ease-in-out',
        'hidden lg:flex',
        sidebarCollapsed ? 'w-[72px]' : 'w-[260px]'
      )}
    >
      {/* Wordmark */}
      <div
        className={cn(
          'flex items-center h-16 px-5 border-b border-[rgba(245,239,226,0.1)]',
          sidebarCollapsed ? 'justify-center px-0' : 'justify-between'
        )}
      >
        {sidebarCollapsed ? (
          <span className="w-8 h-8 rounded-full border border-[rgba(245,239,226,0.3)] flex items-center justify-center text-xs font-medium text-[#f5efe2]">
            R
          </span>
        ) : (
          <span className="text-[22px] font-medium tracking-[-0.02em] text-[#f5efe2]">
            RoomSync
          </span>
        )}
      </div>

      {/* Main Nav */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {mainNavItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                'flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium',
                'transition-all duration-200 group relative',
                isActive
                  ? 'bg-gold-primary/10 text-gold-primary'
                  : 'text-text-secondary hover:text-text-primary hover:bg-dark-hover',
                sidebarCollapsed && 'justify-center px-0'
              )
            }
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative shrink-0">
                <item.icon className="w-5 h-5" />
                {sidebarCollapsed && item.badge !== undefined && item.badge > 0 && (
                  <NotificationDot count={item.badge} />
                )}
              </div>
              {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
            </div>

            {!sidebarCollapsed && item.badge !== undefined && item.badge > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono bg-gold-primary text-dark-base">
                {item.badge > 99 ? '99+' : item.badge}
              </span>
            )}

            {/* Active indicator bar */}
            {location.pathname === item.path && (
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-gold-primary rounded-r-full" />
            )}

            {/* Tooltip for collapsed */}
            {sidebarCollapsed && (
              <div className="absolute left-full ml-2 px-2 py-1 bg-dark-elevated text-text-primary text-xs rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                {item.label}
              </div>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom section */}
      <div className="px-3 py-4 border-t border-dark-border/50 space-y-1">
        {bottomNavItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium',
                'transition-all duration-200',
                isActive
                  ? 'bg-gold-primary/10 text-gold-primary'
                  : 'text-text-secondary hover:text-text-primary hover:bg-dark-hover',
                sidebarCollapsed && 'justify-center px-0'
              )
            }
          >
            <item.icon className="w-5 h-5 shrink-0" />
            {!sidebarCollapsed && <span>{item.label}</span>}
          </NavLink>
        ))}

        {/* Sign Out */}
        <button
          onClick={signOut}
          className={cn(
            'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium w-full',
            'text-text-secondary hover:text-error hover:bg-error/5 transition-all duration-200',
            sidebarCollapsed && 'justify-center px-0'
          )}
        >
          <LogOut className="w-5 h-5 shrink-0" />
          {!sidebarCollapsed && <span>Sign Out</span>}
        </button>

        {/* Collapse toggle */}
        <button
          onClick={toggleSidebarCollapse}
          className={cn(
            'flex items-center gap-3 px-3 py-2 rounded-xl text-sm w-full',
            'text-text-tertiary hover:text-text-secondary transition-all duration-200',
            sidebarCollapsed && 'justify-center px-0'
          )}
        >
          {sidebarCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <>
              <ChevronLeft className="w-4 h-4" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
};
