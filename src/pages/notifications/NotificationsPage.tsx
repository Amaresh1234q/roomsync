import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Badge } from '@/components/ui';
import { ScrollReveal } from '@/components/animations';
import { useAuthStore } from '@/stores/authStore';
import {
  useNotificationStore,
  type ExtendedNotificationItem,
} from '@/stores/notificationStore';
import { toast } from 'sonner';
import {
  Bell,
  Heart,
  MessageCircle,
  UserPlus,
  Calendar,
  Globe,
  ShieldCheck,
  Check,
  CheckCheck,
  Trash2,
  ArrowRight,
} from 'lucide-react';

type FilterTab = 'all' | 'unread' | 'social' | 'events';

const getNotificationMeta = (type: ExtendedNotificationItem['type']) => {
  switch (type) {
    case 'match':
    case 'like':
      return {
        icon: Heart,
        badge: 'Match',
        colorClass: 'bg-gold-primary/15 text-gold-primary border-gold-primary/30',
      };
    case 'connection_request':
    case 'connection_accepted':
      return {
        icon: UserPlus,
        badge: 'Connection',
        colorClass: 'bg-gold-primary/15 text-gold-light border-gold-primary/30',
      };
    case 'message':
      return {
        icon: MessageCircle,
        badge: 'Message',
        colorClass: 'bg-info/15 text-info border-info/30',
      };
    case 'activity_invite':
    case 'activity_reminder':
      return {
        icon: Calendar,
        badge: 'Activity',
        colorClass: 'bg-success/15 text-success border-success/30',
      };
    case 'community_invite':
      return {
        icon: Globe,
        badge: 'Community',
        colorClass: 'bg-warning/15 text-warning border-warning/30',
      };
    default:
      return {
        icon: ShieldCheck,
        badge: 'System',
        colorClass: 'bg-dark-elevated text-text-secondary border-dark-border',
      };
  }
};

export const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const {
    notifications,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
    initRealtime,
    cleanupRealtime,
  } = useNotificationStore();

  const [filterTab, setFilterTab] = useState<FilterTab>('all');

  useEffect(() => {
    if (user?.id) {
      fetchNotifications(user.id);
      initRealtime(user.id);
    }
    return () => {
      cleanupRealtime();
    };
  }, [user, fetchNotifications, initRealtime, cleanupRealtime]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  const filteredList = useMemo(() => {
    return notifications.filter((n) => {
      if (filterTab === 'unread') return !n.isRead;
      if (filterTab === 'social') {
        return ['match', 'like', 'connection_request', 'connection_accepted', 'message'].includes(
          n.type
        );
      }
      if (filterTab === 'events') {
        return ['activity_invite', 'activity_reminder', 'community_invite'].includes(n.type);
      }
      return true;
    });
  }, [notifications, filterTab]);

  const handleOpenNotification = async (item: ExtendedNotificationItem) => {
    if (!item.isRead) {
      await markAsRead(item.id);
    }
    navigate(item.targetPath);
  };

  const handleMarkAllRead = async () => {
    await markAllAsRead(user?.id);
    toast.success('All notifications marked as read.');
  };

  const handleClearAll = async () => {
    await clearAll(user?.id);
    toast.info('Cleared notification feed.');
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-[rgba(245,239,226,0.45)] mb-1">
            Activity Feed
          </p>
          <h1 className="font-display font-normal text-3xl sm:text-4xl text-[#f5efe2] uppercase tracking-[-0.01em] leading-none flex items-center gap-3">
            <span>Notifications</span>
            {unreadCount > 0 && (
              <Badge variant="gold" size="md" className="font-sans">
                {unreadCount} unread
              </Badge>
            )}
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-0.5">
            Stay updated on mutual matches, incoming requests, chats, activities, and communities.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <Button
            variant="secondary"
            size="sm"
            disabled={unreadCount === 0}
            icon={<CheckCheck className="w-3.5 h-3.5" />}
            onClick={handleMarkAllRead}
          >
            Mark all read
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={notifications.length === 0}
            icon={<Trash2 className="w-3.5 h-3.5" />}
            onClick={handleClearAll}
            className="text-text-tertiary hover:text-error"
          >
            Clear all
          </Button>
        </div>
      </div>

      {/* 2. Filter Tabs */}
      <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-dark-card border border-dark-border overflow-x-auto">
        {[
          { id: 'all', label: 'All Updates', count: notifications.length },
          { id: 'unread', label: 'Unread', count: unreadCount },
          {
            id: 'social',
            label: 'Matches & Chats',
            count: notifications.filter((n) =>
              ['match', 'like', 'connection_request', 'connection_accepted', 'message'].includes(
                n.type
              )
            ).length,
          },
          {
            id: 'events',
            label: 'Activities & Groups',
            count: notifications.filter((n) =>
              ['activity_invite', 'activity_reminder', 'community_invite'].includes(n.type)
            ).length,
          },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilterTab(tab.id as FilterTab)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              filterTab === tab.id
                ? 'bg-[#f5efe2] text-[#151510]'
                : 'text-text-secondary hover:text-[#f5efe2]'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                filterTab === tab.id
                  ? 'bg-dark-base/25 text-dark-base font-bold'
                  : 'bg-dark-elevated text-gold-primary'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* 3. Notifications List */}
      <div className="space-y-3">
        {filteredList.length > 0 ? (
          filteredList.map((item, idx) => {
            const meta = getNotificationMeta(item.type);
            const IconComp = meta.icon;

            return (
              <ScrollReveal key={item.id} delay={Math.min(idx * 0.04, 0.25)}>
                <Card
                  variant="glass"
                  padding="md"
                  className={`transition-all group cursor-pointer ${
                    !item.isRead
                      ? 'border-gold-primary/40 bg-gold-primary/[0.03] shadow-[0_10px_30px_rgba(0,0,0,0.4)]'
                      : 'border-dark-border/70 opacity-85 hover:opacity-100'
                  }`}
                  onClick={() => handleOpenNotification(item)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      {/* Icon Avatar */}
                      <div
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${meta.colorClass}`}
                      >
                        <IconComp className="w-5 h-5" />
                      </div>

                      {/* Content */}
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          {!item.isRead && (
                            <span className="w-2 h-2 rounded-full bg-[#f5efe2]" />
                          )}
                          <h3 className="font-bold font-heading text-sm text-white group-hover:text-gold-light transition-colors">
                            {item.title}
                          </h3>
                          <Badge variant="default" size="sm">
                            {meta.badge}
                          </Badge>
                        </div>

                        <p className="text-xs text-text-secondary leading-relaxed">
                          {item.message}
                        </p>

                        <div className="flex items-center gap-3 pt-1 text-[11px] text-text-tertiary">
                          <span className="font-mono">{item.createdAt}</span>
                          <span className="text-gold-primary/80 inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                            Open <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Row Controls */}
                    <div
                      className="flex items-center gap-1 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {!item.isRead && (
                        <button
                          type="button"
                          onClick={() => {
                            markAsRead(item.id);
                            toast.success('Marked as read');
                          }}
                          className="p-2 rounded-xl text-text-tertiary hover:text-gold-primary hover:bg-gold-primary/10 transition-colors"
                          title="Mark as read"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => deleteNotification(item.id)}
                        className="p-2 rounded-xl text-text-tertiary hover:text-error hover:bg-error/10 transition-colors"
                        title="Delete notification"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </Card>
              </ScrollReveal>
            );
          })
        ) : (
          <Card variant="default" className="py-16 text-center space-y-3 bg-[#090908] border-[rgba(245,239,226,0.12)]">
            <div className="w-12 h-12 rounded-full border border-[rgba(245,239,226,0.18)] flex items-center justify-center mx-auto text-[#f5efe2]">
              <Bell className="w-5 h-5" />
            </div>
            <h3 className="font-bold font-heading text-lg text-white">
              You are all caught up
            </h3>
            <p className="text-xs text-text-secondary max-w-sm mx-auto">
              {filterTab === 'unread'
                ? 'No unread notifications right now.'
                : 'New likes, matches, activity reminders, and messages will show up here.'}
            </p>
          </Card>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
