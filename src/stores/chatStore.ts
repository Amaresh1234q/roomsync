import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import type { Message } from '@/types';

export interface ChatParticipant {
  id: string;
  name: string;
  avatar: string;
  occupation: string;
  location: string;
  compatibilityScore: number;
  online: boolean;
}

export interface ExtendedConversation {
  id: string;
  participant: ChatParticipant;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  messageType: 'text' | 'image' | 'system';
  createdAt: string;
  isSelf: boolean;
  status: 'sent' | 'delivered' | 'read';
}

interface ChatState {
  conversations: ExtendedConversation[];
  activeConversationId: string | null;
  messages: Record<string, ChatMessage[]>;
  loading: boolean;
  activeChannel: any | null;

  setActiveConversation: (id: string) => void;
  sendMessage: (conversationId: string, content: string, senderId: string) => Promise<void>;
  initRealtime: (conversationId: string) => void;
  cleanupRealtime: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  conversations: [
    {
      id: 'conv-1',
      participant: {
        id: 'user-1',
        name: 'Rohan Sharma',
        avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200',
        occupation: 'Software Engineer at Cisco',
        location: 'HSR Layout Sector 2',
        compatibilityScore: 96,
        online: true,
      },
      lastMessage: 'Hey! Are you free for a flat visit in HSR this Saturday?',
      lastMessageTime: '12:45 PM',
      unreadCount: 1,
    },
    {
      id: 'conv-2',
      participant: {
        id: 'user-2',
        name: 'Ananya Verma',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
        occupation: 'Product Designer at Razorpay',
        location: 'Koramangala 4th Block',
        compatibilityScore: 93,
        online: false,
      },
      lastMessage: 'Sounds great! The rent includes high-speed WiFi and water bill.',
      lastMessageTime: 'Yesterday',
      unreadCount: 0,
    },
    {
      id: 'conv-3',
      participant: {
        id: 'user-3',
        name: 'Kabir Mehta',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
        occupation: 'Data Scientist at Fractal',
        location: 'Indiranagar 100ft Rd',
        compatibilityScore: 91,
        online: true,
      },
      lastMessage: 'We matched! Excited to connect and discuss finding a 2BHK.',
      lastMessageTime: 'Nov 27',
      unreadCount: 0,
    },
  ],
  activeConversationId: 'conv-1',
  messages: {
    'conv-1': [
      {
        id: 'm1',
        conversationId: 'conv-1',
        senderId: 'user-1',
        content: 'Hi there! Saw your RoomSync profile. We both want a private room in HSR Layout with around ₹14k budget!',
        messageType: 'text',
        createdAt: '12:30 PM',
        isSelf: false,
        status: 'read',
      },
      {
        id: 'm2',
        conversationId: 'conv-1',
        senderId: 'self',
        content: 'Hey Rohan! Yes, exactly. Also noticed you are an early riser and non-smoker, which matches my lifestyle perfectly.',
        messageType: 'text',
        createdAt: '12:35 PM',
        isSelf: true,
        status: 'read',
      },
      {
        id: 'm3',
        conversationId: 'conv-1',
        senderId: 'user-1',
        content: 'Awesome. I shortlisted a 3BHK in HSR Sector 2 with a balcony and modular kitchen. Hey! Are you free for a flat visit in HSR this Saturday?',
        messageType: 'text',
        createdAt: '12:45 PM',
        isSelf: false,
        status: 'delivered',
      },
    ],
    'conv-2': [
      {
        id: 'm4',
        conversationId: 'conv-2',
        senderId: 'user-2',
        content: 'Hello! Thanks for the connect request.',
        messageType: 'text',
        createdAt: 'Yesterday',
        isSelf: false,
        status: 'read',
      },
      {
        id: 'm5',
        conversationId: 'conv-2',
        senderId: 'self',
        content: 'Hey Ananya! Wanted to ask if the Koramangala flat has power backup?',
        messageType: 'text',
        createdAt: 'Yesterday',
        isSelf: true,
        status: 'read',
      },
      {
        id: 'm6',
        conversationId: 'conv-2',
        senderId: 'user-2',
        content: 'Sounds great! The rent includes high-speed WiFi and water bill.',
        messageType: 'text',
        createdAt: 'Yesterday',
        isSelf: false,
        status: 'read',
      },
    ],
  },
  loading: false,
  activeChannel: null,

  setActiveConversation: (id: string) => {
    set((state) => ({
      activeConversationId: id,
      conversations: state.conversations.map((c) =>
        c.id === id ? { ...c, unreadCount: 0 } : c
      ),
    }));
  },

  sendMessage: async (conversationId: string, content: string, senderId: string) => {
    if (!content.trim()) return;

    const timeStr = new Intl.DateTimeFormat('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date());

    const newMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      conversationId,
      senderId: senderId || 'self',
      content: content.trim(),
      messageType: 'text',
      createdAt: timeStr,
      isSelf: true,
      status: 'delivered',
    };

    // Optimistic update
    set((state) => {
      const currentMessages = state.messages[conversationId] || [];
      return {
        messages: {
          ...state.messages,
          [conversationId]: [...currentMessages, newMessage],
        },
        conversations: state.conversations.map((c) =>
          c.id === conversationId
            ? { ...c, lastMessage: content.trim(), lastMessageTime: timeStr }
            : c
        ),
      };
    });

    // Supabase DB insert
    try {
      await supabase.from('messages').insert({
        conversation_id: conversationId.startsWith('conv-') ? null : conversationId,
        sender_id: senderId,
        content: content.trim(),
        message_type: 'text',
      });
    } catch {
      // optimistic state preserved
    }
  },

  initRealtime: (conversationId: string) => {
    const { activeChannel } = get();
    if (activeChannel) {
      supabase.removeChannel(activeChannel);
    }

    try {
      const channel = supabase
        .channel(`room_${conversationId}`)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'messages',
            filter: `conversation_id=eq.${conversationId}`,
          },
          (payload) => {
            const incoming = payload.new as Message;
            const currentUserId = (get() as any).currentUserId;

            if (incoming.sender_id !== currentUserId) {
              const timeStr = new Intl.DateTimeFormat('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true,
              }).format(new Date(incoming.created_at));

              const formatted: ChatMessage = {
                id: incoming.id,
                conversationId: incoming.conversation_id,
                senderId: incoming.sender_id,
                content: incoming.content,
                messageType: incoming.message_type,
                createdAt: timeStr,
                isSelf: false,
                status: 'read',
              };

              set((state) => {
                const existing = state.messages[conversationId] || [];
                return {
                  messages: {
                    ...state.messages,
                    [conversationId]: [...existing, formatted],
                  },
                };
              });
            }
          }
        )
        .subscribe();

      set({ activeChannel: channel });
    } catch {
      // realtime setup gracefully handled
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
