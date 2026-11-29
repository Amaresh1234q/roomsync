import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import type { Notification } from '@/types';

export interface ExtendedNotificationItem {
  id: string;
  type: Notification['type'];
  title: string;
  message: string;
  referenceId: string | null;
  referenceType: string | null;
  isRead: boolean;
  createdAt: string;
  targetPath: string;
}

interface NotificationState {
  notifications: ExtendedNotificationItem[];
  loading: boolean;
  activeChannel: ReturnType<typeof supabase.channel> | null;

  fetchNotifications: (userId: string) => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: (userId?: string) => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  clearAll: (userId?: string) => Promise<void>;
  initRealtime: (userId: string) => void;
  cleanupRealtime: () => void;
}

const mapTargetPath = (type: Notification['type']): string => {
  switch (type) {
    case 'like':
    case 'match':
    case 'connection_request':
    case 'connection_accepted':
      return '/connections';
    case 'message':
      return '/messages';
    case 'activity_invite':
    case 'activity_reminder':
      return '/activities';
    case 'community_invite':
      return '/communities';
    default:
      return '/dashboard';
  }
};

const initialNotifications: ExtendedNotificationItem[] = [
  {
    id: 'notif-1',
    type: 'match',
    title: 'New Mutual Match with Rohan Sharma',
    message: 'You and Rohan Sharma share a 96% compatibility score in HSR Layout. Start a conversation!',
    referenceId: 'user-1',
    referenceType: 'profile',
    isRead: false,
    createdAt: '10 mins ago',
    targetPath: '/connections',
  },
  {
    id: 'notif-2',
    type: 'message',
    title: 'New message from Rohan Sharma',
    message: '"Hey! Are you free for a flat visit in HSR this Saturday?"',
    referenceId: 'conv-1',
    referenceType: 'conversation',
    isRead: false,
    createdAt: '25 mins ago',
    targetPath: '/messages?id=conv-1',
  },
  {
    id: 'notif-3',
    type: 'connection_request',
    title: 'Incoming Roommate Request',
    message: 'Devansh Kulkarni (89% match, Bellandur) sent you a roommate connection request.',
    referenceId: 'user-5',
    referenceType: 'connection',
    isRead: false,
    createdAt: '2 hours ago',
    targetPath: '/connections',
  },
  {
    id: 'notif-4',
    type: 'activity_reminder',
    title: 'Upcoming Activity Tomorrow',
    message: 'Weekend Badminton Doubles League starts tomorrow at 06:30 PM at Play9 Arena, HSR.',
    referenceId: 'act-2',
    referenceType: 'activity',
    isRead: true,
    createdAt: '5 hours ago',
    targetPath: '/activities',
  },
  {
    id: 'notif-5',
    type: 'community_invite',
    title: 'Active Discussion in HSR Fitness & Badminton Club',
    message: 'Rohan Sharma posted court booking updates for Court 3 & 4.',
    referenceId: 'comm-2',
    referenceType: 'community',
    isRead: true,
    createdAt: 'Yesterday',
    targetPath: '/communities',
  },
  {
    id: 'notif-6',
    type: 'system',
    title: 'Privacy Guard Active',
    message: 'Your exact rent budget and personal lifestyle answers remain hidden from public cards.',
    referenceId: null,
    referenceType: 'system',
    isRead: true,
    createdAt: '2 days ago',
    targetPath: '/settings',
  },
];

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: initialNotifications,
  loading: false,
  activeChannel: null,

  fetchNotifications: async (userId: string) => {
    set({ loading: true });
    try {
      const { data } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (data && data.length > 0) {
        const mapped: ExtendedNotificationItem[] = data.map((n: Notification) => ({
          id: n.id,
          type: n.type,
          title: n.title,
          message: n.message,
          referenceId: n.reference_id,
          referenceType: n.reference_type,
          isRead: n.is_read,
          createdAt: new Intl.DateTimeFormat('en-IN', {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
          }).format(new Date(n.created_at)),
          targetPath: mapTargetPath(n.type),
        }));
        set({ notifications: mapped, loading: false });
      } else {
        set({ loading: false });
      }
    } catch {
      set({ loading: false });
    }
  },

  markAsRead: async (id: string) => {
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, isRead: true } : n
      ),
    }));

    try {
      if (!id.startsWith('notif-')) {
        await supabase
          .from('notifications')
          .update({ is_read: true })
          .eq('id', id);
      }
    } catch {
      // optimistic state retained
    }
  },

  markAllAsRead: async (userId?: string) => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
    }));

    try {
      if (userId) {
        await supabase
          .from('notifications')
          .update({ is_read: true })
          .eq('user_id', userId)
          .eq('is_read', false);
      }
    } catch {
      // optimistic state retained
    }
  },

  deleteNotification: async (id: string) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    }));

    try {
      if (!id.startsWith('notif-')) {
        await supabase.from('notifications').delete().eq('id', id);
      }
    } catch {
      // optimistic state retained
    }
  },

  clearAll: async (userId?: string) => {
    set({ notifications: [] });

    try {
      if (userId) {
        await supabase.from('notifications').delete().eq('user_id', userId);
      }
    } catch {
      // optimistic state retained
    }
  },

  initRealtime: (userId: string) => {
    const { activeChannel } = get();
    if (activeChannel) {
      supabase.removeChannel(activeChannel);
    }

    try {
      const channel = supabase
        .channel(`notifications_${userId}`)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'notifications',
            filter: `user_id=eq.${userId}`,
          },
          (payload) => {
            const incoming = payload.new as Notification;
            const formatted: ExtendedNotificationItem = {
              id: incoming.id,
              type: incoming.type,
              title: incoming.title,
              message: incoming.message,
              referenceId: incoming.reference_id,
              referenceType: incoming.reference_type,
              isRead: incoming.is_read,
              createdAt: 'Just now',
              targetPath: mapTargetPath(incoming.type),
            };

            set((state) => ({
              notifications: [formatted, ...state.notifications],
            }));
          }
        )
        .subscribe();

      set({ activeChannel: channel });
    } catch {
      // realtime handled gracefully
    }
  },

  cleanupRealtime: () => {
    const { activeChannel } = get();
    if (activeChannel) {
      supabase.removeChannel(activeChannel);
      set({ activeChannel: null });
    }
  },
}));
