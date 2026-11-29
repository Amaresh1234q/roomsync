import { create } from 'zustand';
import { supabase } from '@/lib/supabase';

export interface ExtendedConnectionItem {
  id: string;
  userId: string;
  name: string;
  age: number;
  avatar: string;
  occupation: string;
  college: string;
  location: string;
  connectionType: 'roommate' | 'friend';
  status: 'pending' | 'accepted' | 'rejected' | 'mutual_match';
  compatibilityScore: number;
  highlights: string[];
  createdAt: string;
  isIncoming?: boolean;
}

interface ConnectionState {
  connections: ExtendedConnectionItem[];
  loading: boolean;
  activeTab: 'matches' | 'connected' | 'received' | 'sent';
  setActiveTab: (tab: 'matches' | 'connected' | 'received' | 'sent') => void;
  fetchConnections: (currentUserId: string) => Promise<void>;
  acceptRequest: (connectionId: string) => Promise<void>;
  declineRequest: (connectionId: string) => Promise<void>;
  cancelRequest: (connectionId: string) => Promise<void>;
  removeConnection: (connectionId: string) => Promise<void>;
  sendRequest: (targetUserId: string, type: 'roommate' | 'friend') => Promise<void>;
}

export const useConnectionStore = create<ConnectionState>((set) => ({
  connections: [
    {
      id: 'conn-1',
      userId: 'user-1',
      name: 'Rohan Sharma',
      age: 23,
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200',
      occupation: 'Software Engineer at Cisco',
      college: 'PES University',
      location: 'HSR Layout Sector 2',
      connectionType: 'roommate',
      status: 'mutual_match',
      compatibilityScore: 96,
      highlights: ['Non-Smoker', 'Early Riser (6:30 AM)', 'Clean & Tidy'],
      createdAt: '2 hours ago',
    },
    {
      id: 'conn-2',
      userId: 'user-3',
      name: 'Kabir Mehta',
      age: 24,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
      occupation: 'Data Scientist at Fractal',
      college: 'IIT Madras',
      location: 'Indiranagar 100ft Rd',
      connectionType: 'roommate',
      status: 'mutual_match',
      compatibilityScore: 91,
      highlights: ['Board Games', 'Office Schedule', 'Equal Split'],
      createdAt: 'Yesterday',
    },
    {
      id: 'conn-3',
      userId: 'user-2',
      name: 'Ananya Verma',
      age: 22,
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
      occupation: 'Product Designer at Razorpay',
      college: 'NIFT Bengaluru',
      location: 'Koramangala 4th Block',
      connectionType: 'roommate',
      status: 'accepted',
      compatibilityScore: 93,
      highlights: ['Vegetarian', 'Clean Space', 'Weekend Treks'],
      createdAt: '3 days ago',
    },
    {
      id: 'conn-4',
      userId: 'user-4',
      name: 'Pooja Nair',
      age: 23,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
      occupation: 'Architectural Consultant',
      college: 'RV College of Architecture',
      location: 'Jayanagar 4th Block',
      connectionType: 'friend',
      status: 'accepted',
      compatibilityScore: 88,
      highlights: ['Quiet Hours', 'Plant Lover', 'Music'],
      createdAt: 'Last week',
    },
    {
      id: 'conn-5',
      userId: 'user-5',
      name: 'Devansh Kulkarni',
      age: 25,
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
      occupation: 'Backend Engineer at Swiggy',
      college: 'NIT Surathkal',
      location: 'Bellandur / ORR',
      connectionType: 'roommate',
      status: 'pending',
      compatibilityScore: 89,
      highlights: ['Gym Partner', 'Non-Smoker', 'Tech Debates'],
      createdAt: '5 hours ago',
      isIncoming: true,
    },
    {
      id: 'conn-6',
      userId: 'user-6',
      name: 'Meera Sen',
      age: 24,
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=200',
      occupation: 'Content Strategist at CRED',
      college: 'Symbiosis Pune',
      location: 'Indiranagar / Domlur',
      connectionType: 'friend',
      status: 'pending',
      compatibilityScore: 84,
      highlights: ['Cinema Buff', 'Book Clubs', 'Filter Coffee'],
      createdAt: '1 day ago',
      isIncoming: false,
    },
  ],
  loading: false,
  activeTab: 'matches',

  setActiveTab: (tab) => set({ activeTab: tab }),

  fetchConnections: async (currentUserId: string) => {
    set({ loading: true });
    try {
      const { data } = await supabase
        .from('connections')
        .select(`
          *,
          sender:profiles!connections_sender_id_fkey(*),
          receiver:profiles!connections_receiver_id_fkey(*)
        `)
        .or(`sender_id.eq.${currentUserId},receiver_id.eq.${currentUserId}`);

      if (data && data.length > 0) {
        const mapped: ExtendedConnectionItem[] = data.map((item: any) => {
          const isSender = item.sender_id === currentUserId;
          const otherProfile = isSender ? item.receiver : item.sender;

          return {
            id: item.id,
            userId: otherProfile?.id || '',
            name: otherProfile?.full_name || 'Member',
            age: otherProfile?.age || 23,
            avatar: otherProfile?.avatar_url || '',
            occupation: otherProfile?.course_or_occupation || 'Professional',
            college: otherProfile?.college || '',
            location: otherProfile?.current_city || 'Bengaluru',
            connectionType: item.connection_type,
            status: item.status,
            compatibilityScore: item.compatibility_score || 85,
            highlights: ['Clean Habits', 'Location Match'],
            createdAt: 'Recent',
            isIncoming: !isSender,
          };
        });
        set({ connections: mapped, loading: false });
      } else {
        set({ loading: false });
      }
    } catch {
      set({ loading: false });
    }
  },

  acceptRequest: async (connectionId: string) => {
    set((state) => ({
      connections: state.connections.map((c) =>
        c.id === connectionId ? { ...c, status: 'accepted' } : c
      ),
    }));

    try {
      await supabase
        .from('connections')
        .update({ status: 'accepted' })
        .eq('id', connectionId);
    } catch {
      // optimistic state retained
    }
  },

  declineRequest: async (connectionId: string) => {
    set((state) => ({
      connections: state.connections.filter((c) => c.id !== connectionId),
    }));

    try {
      await supabase
        .from('connections')
        .update({ status: 'rejected' })
        .eq('id', connectionId);
    } catch {
      // optimistic state retained
    }
  },

  cancelRequest: async (connectionId: string) => {
    set((state) => ({
      connections: state.connections.filter((c) => c.id !== connectionId),
    }));

    try {
      await supabase
        .from('connections')
        .delete()
        .eq('id', connectionId);
    } catch {
      // optimistic state retained
    }
  },

  removeConnection: async (connectionId: string) => {
    set((state) => ({
      connections: state.connections.filter((c) => c.id !== connectionId),
    }));

    try {
      await supabase
        .from('connections')
        .delete()
        .eq('id', connectionId);
    } catch {
      // optimistic state retained
    }
  },

  sendRequest: async (targetUserId: string, type: 'roommate' | 'friend') => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    try {
      await supabase.from('connections').insert({
        sender_id: user.id,
        receiver_id: targetUserId,
        connection_type: type,
        status: 'pending',
      });
    } catch {
      // error handled
    }
  },
}));
