import { create } from 'zustand';
import { supabase } from '@/lib/supabase';

export interface ExtendedActivityItem {
  id: string;
  creatorId: string;
  creatorName: string;
  creatorAvatar: string;
  title: string;
  description: string;
  category: 'Sports & Cricket' | 'Badminton' | 'Trekking & Outdoors' | 'Gaming' | 'Fitness & Gym' | 'Movies & Cinema' | 'Travel & Roadtrips';
  date: string;
  time: string;
  location: string;
  maxParticipants: number;
  participants: {
    id: string;
    name: string;
    avatar: string;
    joinedAt: string;
  }[];
  isJoined: boolean;
  isCreator: boolean;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
}

interface ActivityState {
  activities: ExtendedActivityItem[];
  selectedCategory: string;
  searchQuery: string;
  loading: boolean;

  setSelectedCategory: (category: string) => void;
  setSearchQuery: (query: string) => void;
  fetchActivities: (currentUserId: string) => Promise<void>;
  createActivity: (newActivity: Omit<ExtendedActivityItem, 'id' | 'participants' | 'isJoined' | 'isCreator' | 'status'>, currentUserId: string) => Promise<void>;
  joinActivity: (activityId: string, currentUserId: string, userName: string, userAvatar?: string | null) => Promise<void>;
  leaveActivity: (activityId: string, currentUserId: string) => Promise<void>;
  cancelActivity: (activityId: string) => Promise<void>;
}

export const useActivityStore = create<ActivityState>((set) => ({
  activities: [
    {
      id: 'act-1',
      creatorId: 'user-3',
      creatorName: 'Vikram Joshi',
      creatorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
      title: 'Sunrise Trek to Nandi Hills & Breakfast',
      description: 'Spontaneous early morning drive and trek to catch the golden cloud sunrise at Nandi Hills. Stopping at Indian Paratha Company for breakfast on the way back.',
      category: 'Trekking & Outdoors',
      date: 'Sunday, 30 Nov',
      time: '05:00 AM',
      location: 'Hebbal Flyover Carpool Hub, Bengaluru',
      maxParticipants: 8,
      participants: [
        { id: 'user-3', name: 'Vikram Joshi', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150', joinedAt: '2 days ago' },
        { id: 'user-1', name: 'Rohan Sharma', avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=150', joinedAt: '1 day ago' },
        { id: 'user-5', name: 'Devansh Kulkarni', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150', joinedAt: '5 hours ago' },
        { id: 'user-2', name: 'Ananya Verma', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150', joinedAt: '3 hours ago' },
      ],
      isJoined: false,
      isCreator: false,
      status: 'upcoming',
    },
    {
      id: 'act-2',
      creatorId: 'user-1',
      creatorName: 'Rohan Sharma',
      creatorAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200',
      title: 'Weekend Badminton Doubles League',
      description: 'Looking for 2 intermediate/advanced players for high-intensity wooden court doubles at HSR Play9.',
      category: 'Badminton',
      date: 'Saturday, 29 Nov',
      time: '06:30 PM',
      location: 'Play9 Badminton Arena, HSR Sector 2',
      maxParticipants: 4,
      participants: [
        { id: 'user-1', name: 'Rohan Sharma', avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=150', joinedAt: 'Yesterday' },
        { id: 'p2', name: 'Siddharth Roy', avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=150', joinedAt: '12 hours ago' },
        { id: 'p3', name: 'Karthik Rao', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150', joinedAt: '2 hours ago' },
      ],
      isJoined: true,
      isCreator: false,
      status: 'upcoming',
    },
    {
      id: 'act-3',
      creatorId: 'self',
      creatorName: 'You',
      creatorAvatar: '',
      title: 'Box Cricket Tournament & Evening Chai',
      description: 'Casual 7-a-side box cricket match under turf lights. All equipment provided. Beginners and pros welcome!',
      category: 'Sports & Cricket',
      date: 'Next Saturday',
      time: '05:00 PM',
      location: 'TurfPark Koramangala 8th Block',
      maxParticipants: 14,
      participants: [
        { id: 'self', name: 'You', avatar: '', joinedAt: 'Just now' },
        { id: 'user-3', name: 'Kabir Mehta', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150', joinedAt: '1 day ago' },
      ],
      isJoined: true,
      isCreator: true,
      status: 'upcoming',
    },
    {
      id: 'act-4',
      creatorId: 'user-6',
      creatorName: 'Meera Sen',
      creatorAvatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=200',
      title: 'IMAX Movie Outing & Dinner Discussion',
      description: 'Catching the latest Nolan release at PVR Superplex Forum Mall, followed by craft burgers and movie dissection.',
      category: 'Movies & Cinema',
      date: 'Friday, 5 Dec',
      time: '07:15 PM',
      location: 'PVR IMAX Forum Mall, Koramangala',
      maxParticipants: 6,
      participants: [
        { id: 'user-6', name: 'Meera Sen', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=150', joinedAt: '3 days ago' },
        { id: 'user-4', name: 'Pooja Nair', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150', joinedAt: '2 days ago' },
      ],
      isJoined: false,
      isCreator: false,
      status: 'upcoming',
    },
  ],
  selectedCategory: 'All',
  searchQuery: '',
  loading: false,

  setSelectedCategory: (category) => set({ selectedCategory: category }),
  setSearchQuery: (query) => set({ searchQuery: query }),

  fetchActivities: async (currentUserId: string) => {
    set({ loading: true });
    try {
      const { data } = await supabase
        .from('activities')
        .select(`
          *,
          creator:profiles!activities_creator_id_fkey(*),
          participants:activity_participants(
            id,
            user_id,
            profile:profiles(id, full_name, avatar_url)
          )
        `)
        .order('activity_date', { ascending: true });

      if (data && data.length > 0) {
        const mapped: ExtendedActivityItem[] = data.map((item: any) => ({
          id: item.id,
          creatorId: item.creator_id,
          creatorName: item.creator?.full_name || 'Member',
          creatorAvatar: item.creator?.avatar_url || '',
          title: item.title,
          description: item.description || '',
          category: item.category as any,
          date: item.activity_date,
          time: item.activity_time || 'TBD',
          location: item.location || 'Bengaluru',
          maxParticipants: item.max_participants || 10,
          participants: (item.participants || []).map((p: any) => ({
            id: p.profile?.id || p.user_id,
            name: p.profile?.full_name || 'Participant',
            avatar: p.profile?.avatar_url || '',
            joinedAt: 'Recent',
          })),
          isJoined: (item.participants || []).some((p: any) => p.user_id === currentUserId),
          isCreator: item.creator_id === currentUserId,
          status: item.status,
        }));
        set({ activities: mapped, loading: false });
      } else {
        set({ loading: false });
      }
    } catch {
      set({ loading: false });
    }
  },

  createActivity: async (newAct, currentUserId) => {
    const created: ExtendedActivityItem = {
      ...newAct,
      id: `act-${Date.now()}`,
      creatorId: currentUserId,
      creatorName: newAct.creatorName || 'You',
      creatorAvatar: newAct.creatorAvatar || '',
      participants: [
        {
          id: currentUserId,
          name: newAct.creatorName || 'You',
          avatar: newAct.creatorAvatar || '',
          joinedAt: 'Just now',
        },
      ],
      isJoined: true,
      isCreator: true,
      status: 'upcoming',
    };

    set((state) => ({
      activities: [created, ...state.activities],
    }));

    try {
      await supabase.from('activities').insert({
        creator_id: currentUserId,
        title: newAct.title,
        description: newAct.description,
        category: newAct.category,
        activity_date: new Date().toISOString().split('T')[0],
        activity_time: newAct.time,
        location: newAct.location,
        max_participants: newAct.maxParticipants,
      });
    } catch {
      // optimistic state preserved
    }
  },

  joinActivity: async (activityId, currentUserId, userName, userAvatar) => {
    set((state) => ({
      activities: state.activities.map((act) => {
        if (act.id === activityId) {
          const alreadyIn = act.participants.some((p) => p.id === currentUserId);
          if (alreadyIn) return act;

          return {
            ...act,
            isJoined: true,
            participants: [
              ...act.participants,
              {
                id: currentUserId,
                name: userName || 'You',
                avatar: userAvatar || '',
                joinedAt: 'Just now',
              },
            ],
          };
        }
        return act;
      }),
    }));

    try {
      await supabase.from('activity_participants').insert({
        activity_id: activityId,
        user_id: currentUserId,
        status: 'joined',
      });
    } catch {
      // optimistic state preserved
    }
  },

  leaveActivity: async (activityId, currentUserId) => {
    set((state) => ({
      activities: state.activities.map((act) => {
        if (act.id === activityId) {
          return {
            ...act,
            isJoined: false,
            participants: act.participants.filter((p) => p.id !== currentUserId),
          };
        }
        return act;
      }),
    }));

    try {
      await supabase
        .from('activity_participants')
        .delete()
        .eq('activity_id', activityId)
        .eq('user_id', currentUserId);
    } catch {
      // optimistic state preserved
    }
  },

  cancelActivity: async (activityId) => {
    set((state) => ({
      activities: state.activities.filter((act) => act.id !== activityId),
    }));

    try {
      await supabase
        .from('activities')
        .delete()
        .eq('id', activityId);
    } catch {
      // optimistic state preserved
    }
  },
}));
