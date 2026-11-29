import React, { useRef, useEffect, useState, useMemo } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useUIStore } from '@/stores/uiStore';
import { useAuthStore } from '@/stores/authStore';
import { useProfileStore } from '@/stores/profileStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { Avatar, NotificationDot } from '@/components/ui';
import gsap from 'gsap';
import {
  Bell,
  Search,
  Menu,
  X,
  ArrowRight,
  LayoutDashboard,
  Users,
  MessageCircle,
  Calendar,
  Globe,
  User,
  Settings,
} from 'lucide-react';

const quickJumpLinks = [
  { label: 'Dashboard Overview', path: '/dashboard', icon: LayoutDashboard, keywords: 'home stats matches' },
  { label: 'Discover Roommates & Friends', path: '/discover', icon: Search, keywords: 'find roommates filter swipe match' },
  { label: 'Connections & Requests', path: '/connections', icon: Users, keywords: 'mutual requests friends' },
  { label: 'Direct Messages', path: '/messages', icon: MessageCircle, keywords: 'chat realtime inbox' },
  { label: 'Activities & Outings', path: '/activities', icon: Calendar, keywords: 'cricket badminton trek gym movies' },
  { label: 'Communities & Groups', path: '/communities', icon: Globe, keywords: 'groups chat circles moderation' },
  { label: 'Notifications Center', path: '/notifications', icon: Bell, keywords: 'alerts updates' },
  { label: 'My Profile & Lifestyle', path: '/profile', icon: User, keywords: 'bio budget habits' },
  { label: 'Settings & Privacy Guard', path: '/settings', icon: Settings, keywords: 'privacy security password' },
];

export const Topbar: React.FC = () => {
  const navigate = useNavigate();
  const { mobileMenuOpen, setMobileMenuOpen } = useUIStore();
  const { user } = useAuthStore();
  const { profile } = useProfileStore();
  const { notifications, markAsRead, markAllAsRead } = useNotificationStore();

  const topbarRef = useRef<HTMLElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  const [showBellDropdown, setShowBellDropdown] = useState(false);
  const [showQuickSearch, setShowQuickSearch] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  // Get page title from path
  const getPageTitle = (): string => {
    const path = location.pathname.split('/')[1];
    const titles: Record<string, string> = {
      dashboard: 'Dashboard',
      discover: 'Discover',
      connections: 'Connections',
      messages: 'Messages',
      activities: 'Activities',
      communities: 'Communities',
      notifications: 'Notifications',
      profile: 'Profile',
      settings: 'Settings',
    };
    return titles[path] || 'RoomSync';
  };

  useEffect(() => {
    const el = topbarRef.current;
    if (!el) return;
    gsap.fromTo(
      el,
      { y: -10, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.4, ease: 'power2.out' }
    );
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowBellDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Ctrl+K shortcut for Quick Search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowQuickSearch((prev) => !prev);
      } else if (e.key === 'Escape') {
        setShowQuickSearch(false);
        setShowBellDropdown(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filteredQuickLinks = useMemo(() => {
    if (!quickQuery.trim()) return quickJumpLinks;
    const q = quickQuery.toLowerCase();
    return quickJumpLinks.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [quickQuery]);

  const displayName = profile?.full_name || user?.user_metadata?.full_name || user?.email || 'User';
  const displayAvatar = profile?.avatar_url || user?.user_metadata?.avatar_url;

  return (
    <>
      <header
        ref={topbarRef}
        className="sticky top-0 z-30 glass-strong border-b border-dark-border/50"
      >
        <div className="flex items-center justify-between h-16 px-4 lg:px-6">
          {/* Left: Mobile menu toggle + Page title */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-text-secondary hover:text-text-primary hover:bg-dark-hover transition-colors"
              aria-label="Toggle mobile menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <h1 className="text-xs sm:text-sm font-medium uppercase tracking-[0.16em] text-[#f5efe2]">
              {getPageTitle()}
            </h1>
          </div>

          {/* Right: Quick Search + Notifications + Avatar */}
          <div className="flex items-center gap-2">
            {/* Search button */}
            <button
              onClick={() => setShowQuickSearch(true)}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-text-secondary hover:text-text-primary hover:bg-dark-hover border border-transparent hover:border-dark-border transition-all duration-200"
              title="Quick Navigation (Ctrl+K)"
            >
              <Search className="w-4 h-4" />
              <span className="hidden md:inline text-xs text-text-tertiary">Quick Jump</span>
              <kbd className="hidden md:inline px-1.5 py-0.5 text-[10px] rounded bg-dark-card border border-dark-border text-text-muted font-mono">
                Ctrl K
              </kbd>
            </button>

            {/* Notifications Bell & Preview Popover */}
            <div ref={dropdownRef} className="relative">
              <button
                onClick={() => setShowBellDropdown(!showBellDropdown)}
                className="relative p-2.5 rounded-xl text-text-secondary hover:text-text-primary hover:bg-dark-hover transition-all duration-200"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <NotificationDot count={unreadCount} className="top-1 right-1" />
                )}
              </button>

              {showBellDropdown && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-[#0b0b09] border border-[rgba(245,239,226,0.16)] shadow-2xl overflow-hidden z-50 animate-scale-in">
                  <div className="px-4 py-3 border-b border-[rgba(245,239,226,0.1)] flex items-center justify-between bg-[#121210]">
                    <span className="text-xs font-medium uppercase tracking-[0.12em] text-[#f5efe2]">
                      Notifications ({unreadCount})
                    </span>
                    {unreadCount > 0 && (
                      <button
                        onClick={() => markAllAsRead(user?.id)}
                        className="text-[11px] text-gold-primary hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y divide-dark-border/40">
                    {notifications.slice(0, 5).map((item) => (
                      <div
                        key={item.id}
                        onClick={() => {
                          if (!item.isRead) markAsRead(item.id);
                          setShowBellDropdown(false);
                          navigate(item.targetPath);
                        }}
                        className={`p-3.5 cursor-pointer hover:bg-dark-hover transition-colors ${
                          !item.isRead ? 'bg-gold-primary/[0.04]' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-semibold text-white">{item.title}</p>
                          {!item.isRead && (
                            <span className="w-2 h-2 rounded-full bg-gold-primary shrink-0 mt-1" />
                          )}
                        </div>
                        <p className="text-[11px] text-text-secondary line-clamp-2 mt-0.5">
                          {item.message}
                        </p>
                        <span className="text-[10px] text-text-muted font-mono mt-1 block">
                          {item.createdAt}
                        </span>
                      </div>
                    ))}
                    {notifications.length === 0 && (
                      <div className="p-6 text-center text-xs text-text-tertiary">
                        No notifications right now.
                      </div>
                    )}
                  </div>

                  <Link
                    to="/notifications"
                    onClick={() => setShowBellDropdown(false)}
                    className="block py-2.5 text-center text-xs font-semibold text-gold-primary hover:bg-dark-hover border-t border-dark-border/60"
                  >
                    View all notifications →
                  </Link>
                </div>
              )}
            </div>

            {/* User avatar */}
            <Link to="/profile" className="ml-1 hover:opacity-90 transition-opacity" title="View Profile">
              <Avatar name={displayName} src={displayAvatar} size="sm" ring />
            </Link>
          </div>
        </div>
      </header>

      {/* Quick Jump Command Modal */}
      {showQuickSearch && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-dark-base/80 backdrop-blur-md animate-fade-in"
          onClick={() => setShowQuickSearch(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-[#0b0b09] border border-[rgba(245,239,226,0.2)] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-3.5 border-b border-dark-border/60 flex items-center gap-3">
              <Search className="w-4 h-4 text-gold-primary shrink-0" />
              <input
                type="text"
                autoFocus
                placeholder="Jump to Discover, Activities, Communities, Messages..."
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                className="flex-1 bg-transparent text-sm text-white placeholder:text-text-muted outline-none"
              />
              <button
                onClick={() => setShowQuickSearch(false)}
                className="p-1 rounded-lg text-text-tertiary hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {filteredQuickLinks.map((item) => (
                <button
                  key={item.path}
                  onClick={() => {
                    setShowQuickSearch(false);
                    setQuickQuery('');
                    navigate(item.path);
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left text-xs font-medium text-text-secondary hover:text-white hover:bg-gold-primary/10 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <item.icon className="w-4 h-4 text-gold-primary" />
                    <span>{item.label}</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-text-muted group-hover:text-gold-primary transition-colors" />
                </button>
              ))}
              {filteredQuickLinks.length === 0 && (
                <div className="py-8 text-center text-xs text-text-tertiary">
                  No matching pages found.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
