import React, { useMemo } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useChatStore } from '@/stores/chatStore';
import { NotificationDot } from '@/components/ui';
import {
  LayoutDashboard,
  Search,
  MessageCircle,
  Calendar,
  User,
} from 'lucide-react';

const mobileNavItems = [
  { label: 'Home', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Discover', path: '/discover', icon: Search },
  { label: 'Messages', path: '/messages', icon: MessageCircle },
  { label: 'Activities', path: '/activities', icon: Calendar },
  { label: 'Profile', path: '/profile', icon: User },
];

export const MobileNav: React.FC = () => {
  const location = useLocation();
  const { conversations } = useChatStore();

  const unreadMessages = useMemo(
    () => conversations.reduce((acc, c) => acc + c.unreadCount, 0),
    [conversations]
  );

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 glass-strong lg:hidden">
      <div className="flex items-center justify-around h-16 px-2">
        {mobileNavItems.map((item) => {
          const isActive = location.pathname === item.path;
          const showBadge = item.path === '/messages' && unreadMessages > 0;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                'flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all duration-200',
                isActive
                  ? 'text-gold-primary'
                  : 'text-text-tertiary hover:text-text-secondary'
              )}
            >
              <div className="relative">
                <item.icon className="w-5 h-5" />
                {showBadge && <NotificationDot count={unreadMessages} />}
                {/* Active dot */}
                {isActive && (
                  <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#f5efe2]" />
                )}
              </div>
              <span className="text-[10px] font-medium">{item.label}</span>
            </NavLink>
          );
        })}
      </div>
      {/* Safe area padding for notched phones */}
      <div className="h-[env(safe-area-inset-bottom)]" />
    </nav>
  );
};
