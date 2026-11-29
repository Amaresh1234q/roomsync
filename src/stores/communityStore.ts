import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import type { CommunityMessage } from '@/types';

export type CommunityRole = 'admin' | 'moderator' | 'member';

export interface CommunityMemberItem {
  id: string;
  userId: string;
  name: string;
  avatar: string;
  role: CommunityRole;
  joinedAt: string;
}

export interface CommunityChatMessageItem {
  id: string;
  communityId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  senderRole?: CommunityRole;
  content: string;
  messageType: 'text' | 'image' | 'system';
  createdAt: string;
}

export interface ExtendedCommunityItem {
  id: string;
  name: string;
  description: string;
  category: string;
  type: 'public' | 'private';
  creatorId: string;
  creatorName: string;
  memberCount: number;
  isMember: boolean;
  hasRequested?: boolean;
  userRole: CommunityRole | null;
  members: CommunityMemberItem[];
}

interface CommunityState {
  communities: ExtendedCommunityItem[];
  messages: Record<string, CommunityChatMessageItem[]>;
  activeCommunityId: string | null;
  loading: boolean;
  activeChannel: ReturnType<typeof supabase.channel> | null;

  setActiveCommunity: (id: string | null) => void;
  fetchCommunities: (currentUserId: string) => Promise<void>;
  fetchCommunityMessages: (communityId: string) => Promise<void>;
  createCommunity: (
    payload: {
      name: string;
      description: string;
      category: string;
      type: 'public' | 'private';
    },
    currentUser: { id: string; name: string; avatar?: string | null }
  ) => Promise<ExtendedCommunityItem>;
  joinCommunity: (
    communityId: string,
    currentUser: { id: string; name: string; avatar?: string | null }
  ) => Promise<'joined' | 'requested'>;
  leaveCommunity: (communityId: string, currentUserId: string) => Promise<void>;
  sendCommunityMessage: (
    communityId: string,
    content: string,
    sender: { id: string; name: string; avatar?: string | null }
  ) => Promise<void>;
  deleteCommunityMessage: (communityId: string, messageId: string) => Promise<void>;
  removeMember: (communityId: string, targetUserId: string, targetName: string) => Promise<void>;
  updateMemberRole: (
    communityId: string,
    targetUserId: string,
    targetName: string,
    newRole: CommunityRole
  ) => Promise<void>;
  toggleCommunityPrivacy: (communityId: string) => Promise<void>;
  deleteCommunity: (communityId: string) => Promise<void>;
  initCommunityRealtime: (communityId: string, currentUserId: string) => void;
  cleanupCommunityRealtime: () => void;
}

const initialCommunities: ExtendedCommunityItem[] = [
  {
    id: 'comm-1',
    name: 'Bengaluru Tech & Builders',
    description: 'Engineers, designers & founders sharing apartments, weekend hackathons, and co-working spots across Bengaluru.',
    category: 'Technology',
    type: 'public',
    creatorId: 'user-1',
    creatorName: 'Rohan Sharma',
    memberCount: 468,
    isMember: true,
    userRole: 'member',
    members: [
      {
        id: 'cm-1',
        userId: 'user-1',
        name: 'Rohan Sharma',
        avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=150',
        role: 'admin',
        joinedAt: '6 months ago',
      },
      {
        id: 'cm-2',
        userId: 'user-5',
        name: 'Devansh Kulkarni',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150',
        role: 'moderator',
        joinedAt: '4 months ago',
      },
      {
        id: 'cm-3',
        userId: 'user-2',
        name: 'Ananya Verma',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
        role: 'member',
        joinedAt: '2 months ago',
      },
      {
        id: 'cm-self-1',
        userId: 'self',
        name: 'You',
        avatar: '',
        role: 'member',
        joinedAt: '2 weeks ago',
      },
    ],
  },
  {
    id: 'comm-2',
    name: 'HSR Fitness & Badminton Club',
    description: 'Morning runners, gym partners, and evening wooden-court badminton doubles groups around HSR Sector 1–7.',
    category: 'Sports & Fitness',
    type: 'public',
    creatorId: 'self',
    creatorName: 'You',
    memberCount: 215,
    isMember: true,
    userRole: 'admin',
    members: [
      {
        id: 'cm-self-2',
        userId: 'self',
        name: 'You',
        avatar: '',
        role: 'admin',
        joinedAt: '3 months ago',
      },
      {
        id: 'cm-4',
        userId: 'user-1',
        name: 'Rohan Sharma',
        avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=150',
        role: 'moderator',
        joinedAt: '2 months ago',
      },
      {
        id: 'cm-5',
        userId: 'user-3',
        name: 'Kabir Mehta',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
        role: 'member',
        joinedAt: '3 weeks ago',
      },
      {
        id: 'cm-6',
        userId: 'user-4',
        name: 'Pooja Nair',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
        role: 'member',
        joinedAt: '5 days ago',
      },
    ],
  },
  {
    id: 'comm-3',
    name: 'Koramangala Flatmates Network',
    description: 'Direct owner listings, verified 2BHK/3BHK vacancies, and flatmate introductions across Koramangala Blocks 1–8.',
    category: 'Roommate Discovery',
    type: 'public',
    creatorId: 'user-2',
    creatorName: 'Ananya Verma',
    memberCount: 820,
    isMember: false,
    userRole: null,
    members: [
      {
        id: 'cm-7',
        userId: 'user-2',
        name: 'Ananya Verma',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
        role: 'admin',
        joinedAt: '8 months ago',
      },
      {
        id: 'cm-8',
        userId: 'user-6',
        name: 'Meera Sen',
        avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=150',
        role: 'moderator',
        joinedAt: '5 months ago',
      },
    ],
  },
  {
    id: 'comm-4',
    name: 'Weekend Trekkers & Wanderers',
    description: 'Carpooling for Coorg, Chikmagalur, Kudremukh, and Nandi Hills sunrise treks. Zero-litter community.',
    category: 'Outdoors & Trekking',
    type: 'public',
    creatorId: 'user-3',
    creatorName: 'Kabir Mehta',
    memberCount: 310,
    isMember: false,
    userRole: null,
    members: [
      {
        id: 'cm-9',
        userId: 'user-3',
        name: 'Kabir Mehta',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
        role: 'admin',
        joinedAt: '1 year ago',
      },
    ],
  },
  {
    id: 'comm-5',
    name: 'Indiranagar Founders & Creatives',
    description: 'Private verified circle for product builders, architects, and creators looking for quiet upscale spaces in Indiranagar.',
    category: 'Networking',
    type: 'private',
    creatorId: 'user-6',
    creatorName: 'Meera Sen',
    memberCount: 94,
    isMember: false,
    hasRequested: false,
    userRole: null,
    members: [
      {
        id: 'cm-10',
        userId: 'user-6',
        name: 'Meera Sen',
        avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=150',
        role: 'admin',
        joinedAt: '6 months ago',
      },
      {
        id: 'cm-11',
        userId: 'user-4',
        name: 'Pooja Nair',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
        role: 'member',
        joinedAt: '2 months ago',
      },
    ],
  },
  {
    id: 'comm-6',
    name: 'Culinary & Flat Cooking Hacks',
    description: 'Quick 20-minute weeknight recipes, reliable cook contacts, and kitchen appliance sharing tips for shared flats.',
    category: 'Food & Cooking',
    type: 'public',
    creatorId: 'user-4',
    creatorName: 'Pooja Nair',
    memberCount: 178,
    isMember: false,
    userRole: null,
    members: [
      {
        id: 'cm-12',
        userId: 'user-4',
        name: 'Pooja Nair',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
        role: 'admin',
        joinedAt: '4 months ago',
      },
    ],
  },
];

const initialMessages: Record<string, CommunityChatMessageItem[]> = {
  'comm-1': [
    {
      id: 'cmsg-1',
      communityId: 'comm-1',
      senderId: 'user-1',
      senderName: 'Rohan Sharma',
      senderAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=150',
      senderRole: 'admin',
      content: 'Welcome to Bengaluru Tech & Builders! Feel free to post flatmate leads or co-working meetups here.',
      messageType: 'text',
      createdAt: '10:15 AM',
    },
    {
      id: 'cmsg-2',
      communityId: 'comm-1',
      senderId: 'user-5',
      senderName: 'Devansh Kulkarni',
      senderAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150',
      senderRole: 'moderator',
      content: 'Anyone up for working from Third Wave Coffee in HSR Sector 2 around 2 PM today?',
      messageType: 'text',
      createdAt: '11:30 AM',
    },
    {
      id: 'cmsg-3',
      communityId: 'comm-1',
      senderId: 'user-2',
      senderName: 'Ananya Verma',
      senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
      senderRole: 'member',
      content: 'I will be there around 2:30 PM! Also sharing a lead for a clean 3BHK near Agara Lake.',
      messageType: 'text',
      createdAt: '12:05 PM',
    },
  ],
  'comm-2': [
    {
      id: 'cmsg-4',
      communityId: 'comm-2',
      senderId: 'user-1',
      senderName: 'Rohan Sharma',
      senderAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=150',
      senderRole: 'moderator',
      content: 'Booked Court 3 & 4 at Play9 for tomorrow evening 6:30 PM. Who is in for doubles?',
      messageType: 'text',
      createdAt: '09:40 AM',
    },
    {
      id: 'cmsg-5',
      communityId: 'comm-2',
      senderId: 'user-3',
      senderName: 'Kabir Mehta',
      senderAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
      senderRole: 'member',
      content: 'Count me in! Bringing extra Yonex Mavis 350 shuttles.',
      messageType: 'text',
      createdAt: '10:12 AM',
    },
  ],
  'comm-3': [
    {
      id: 'cmsg-6',
      communityId: 'comm-3',
      senderId: 'user-2',
      senderName: 'Ananya Verma',
      senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
      senderRole: 'admin',
      content: 'Reminder: Please mention rent, deposit, and move-in date clearly when posting vacancies. No broker spam!',
      messageType: 'text',
      createdAt: 'Yesterday',
    },
  ],
};

export const useCommunityStore = create<CommunityState>((set, get) => ({
  communities: initialCommunities,
  messages: initialMessages,
  activeCommunityId: null,
  loading: false,
  activeChannel: null,

  setActiveCommunity: (id) => set({ activeCommunityId: id }),

  fetchCommunities: async (currentUserId: string) => {
    set({ loading: true });
    try {
      const { data } = await supabase
        .from('communities')
        .select(`
          *,
          creator:profiles!communities_creator_id_fkey(id, full_name),
          members:community_members(
            id,
            user_id,
            role,
            joined_at,
            profile:profiles(id, full_name, avatar_url)
          )
        `)
        .order('created_at', { ascending: false });

      if (data && data.length > 0) {
        const mapped: ExtendedCommunityItem[] = data.map((c: any) => {
          const membersList: CommunityMemberItem[] = (c.members || []).map((m: any) => ({
            id: m.id,
            userId: m.user_id,
            name: m.profile?.full_name || 'Member',
            avatar: m.profile?.avatar_url || '',
            role: m.role as CommunityRole,
            joinedAt: new Date(m.joined_at).toLocaleDateString(),
          }));

          const myRecord = membersList.find((m) => m.userId === currentUserId);

          return {
            id: c.id,
            name: c.name,
            description: c.description || '',
            category: c.category || 'General',
            type: c.type,
            creatorId: c.creator_id,
            creatorName: c.creator?.full_name || 'Admin',
            memberCount: c.member_count || membersList.length,
            isMember: Boolean(myRecord),
            userRole: myRecord ? myRecord.role : null,
            members: membersList,
          };
        });
        set({ communities: mapped, loading: false });
      } else {
        set({ loading: false });
      }
    } catch {
      set({ loading: false });
    }
  },

  fetchCommunityMessages: async (communityId: string) => {
    try {
      const { data } = await supabase
        .from('community_messages')
        .select(`
          *,
          sender:profiles!community_messages_sender_id_fkey(id, full_name, avatar_url)
        `)
        .eq('community_id', communityId)
        .order('created_at', { ascending: true });

      if (data && data.length > 0) {
        const community = get().communities.find((c) => c.id === communityId);
        const mapped: CommunityChatMessageItem[] = data.map((m: any) => {
          const memberRecord = community?.members.find((mem) => mem.userId === m.sender_id);
          return {
            id: m.id,
            communityId: m.community_id,
            senderId: m.sender_id,
            senderName: m.sender?.full_name || 'Member',
            senderAvatar: m.sender?.avatar_url || '',
            senderRole: memberRecord?.role || 'member',
            content: m.content,
            messageType: m.message_type,
            createdAt: new Intl.DateTimeFormat('en-IN', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: true,
            }).format(new Date(m.created_at)),
          };
        });

        set((state) => ({
          messages: {
            ...state.messages,
            [communityId]: mapped,
          },
        }));
      }
    } catch {
      // keep existing local/mock messages
    }
  },

  createCommunity: async (payload, currentUser) => {
    const newId = `comm-${Date.now()}`;
    const newCommunity: ExtendedCommunityItem = {
      id: newId,
      name: payload.name.trim(),
      description: payload.description.trim(),
      category: payload.category,
      type: payload.type,
      creatorId: currentUser.id,
      creatorName: currentUser.name,
      memberCount: 1,
      isMember: true,
      userRole: 'admin',
      members: [
        {
          id: `cm-${Date.now()}`,
          userId: currentUser.id,
          name: currentUser.name,
          avatar: currentUser.avatar || '',
          role: 'admin',
          joinedAt: 'Just now',
        },
      ],
    };

    const welcomeMessage: CommunityChatMessageItem = {
      id: `cmsg-${Date.now()}`,
      communityId: newId,
      senderId: 'system',
      senderName: 'System',
      senderAvatar: '',
      content: `${currentUser.name} created ${newCommunity.name} (${newCommunity.type} community).`,
      messageType: 'system',
      createdAt: 'Just now',
    };

    set((state) => ({
      communities: [newCommunity, ...state.communities],
      messages: {
        ...state.messages,
        [newId]: [welcomeMessage],
      },
    }));

    try {
      const { data } = await supabase
        .from('communities')
        .insert({
          name: payload.name.trim(),
          description: payload.description.trim(),
          category: payload.category,
          type: payload.type,
          creator_id: currentUser.id,
          member_count: 1,
        })
        .select()
        .single();

      if (data) {
        await supabase.from('community_members').insert({
          community_id: data.id,
          user_id: currentUser.id,
          role: 'admin',
        });
      }
    } catch {
      // optimistic state preserved
    }

    return newCommunity;
  },

  joinCommunity: async (communityId, currentUser) => {
    const target = get().communities.find((c) => c.id === communityId);
    if (!target) return 'joined';

    // Private community triggers request flow
    if (target.type === 'private' && !target.isMember) {
      set((state) => ({
        communities: state.communities.map((c) =>
          c.id === communityId ? { ...c, hasRequested: true } : c
        ),
      }));
      return 'requested';
    }

    const newMember: CommunityMemberItem = {
      id: `cm-${Date.now()}`,
      userId: currentUser.id,
      name: currentUser.name,
      avatar: currentUser.avatar || '',
      role: 'member',
      joinedAt: 'Just now',
    };

    const joinNotice: CommunityChatMessageItem = {
      id: `cmsg-${Date.now()}`,
      communityId,
      senderId: 'system',
      senderName: 'System',
      senderAvatar: '',
      content: `${currentUser.name} joined the community.`,
      messageType: 'system',
      createdAt: 'Just now',
    };

    set((state) => ({
      communities: state.communities.map((c) => {
        if (c.id !== communityId) return c;
        const alreadyIn = c.members.some((m) => m.userId === currentUser.id);
        if (alreadyIn) return { ...c, isMember: true, userRole: 'member' };

        return {
          ...c,
          isMember: true,
          userRole: 'member',
          memberCount: c.memberCount + 1,
          members: [...c.members, newMember],
        };
      }),
      messages: {
        ...state.messages,
        [communityId]: [...(state.messages[communityId] || []), joinNotice],
      },
    }));

    try {
      await supabase.from('community_members').insert({
        community_id: communityId,
        user_id: currentUser.id,
        role: 'member',
      });
    } catch {
      // optimistic state preserved
    }

    return 'joined';
  },

  leaveCommunity: async (communityId, currentUserId) => {
    set((state) => ({
      communities: state.communities.map((c) => {
        if (c.id !== communityId) return c;
        return {
          ...c,
          isMember: false,
          userRole: null,
          memberCount: Math.max(0, c.memberCount - 1),
          members: c.members.filter(
            (m) => m.userId !== currentUserId && m.userId !== 'self'
          ),
        };
      }),
      activeCommunityId: state.activeCommunityId === communityId ? null : state.activeCommunityId,
    }));

    try {
      await supabase
        .from('community_members')
        .delete()
        .eq('community_id', communityId)
        .eq('user_id', currentUserId);
    } catch {
      // optimistic state preserved
    }
  },

  sendCommunityMessage: async (communityId, content, sender) => {
    if (!content.trim()) return;

    const community = get().communities.find((c) => c.id === communityId);
    const myRole = community?.userRole || 'member';

    const timeStr = new Intl.DateTimeFormat('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date());

    const msg: CommunityChatMessageItem = {
      id: `cmsg-${Date.now()}`,
      communityId,
      senderId: sender.id,
      senderName: sender.name,
      senderAvatar: sender.avatar || '',
      senderRole: myRole,
      content: content.trim(),
      messageType: 'text',
      createdAt: timeStr,
    };

    set((state) => ({
      messages: {
        ...state.messages,
        [communityId]: [...(state.messages[communityId] || []), msg],
      },
    }));

    try {
      if (!communityId.startsWith('comm-')) {
        await supabase.from('community_messages').insert({
          community_id: communityId,
          sender_id: sender.id,
          content: content.trim(),
          message_type: 'text',
        });
      }
    } catch {
      // optimistic state preserved
    }
  },

  deleteCommunityMessage: async (communityId, messageId) => {
    set((state) => ({
      messages: {
        ...state.messages,
        [communityId]: (state.messages[communityId] || []).filter((m) => m.id !== messageId),
      },
    }));

    try {
      if (!messageId.startsWith('cmsg-')) {
        await supabase.from('community_messages').delete().eq('id', messageId);
      }
    } catch {
      // optimistic state preserved
    }
  },

  removeMember: async (communityId, targetUserId, targetName) => {
    const modNotice: CommunityChatMessageItem = {
      id: `cmsg-${Date.now()}`,
      communityId,
      senderId: 'system',
      senderName: 'System',
      senderAvatar: '',
      content: `${targetName} was removed from the community by a moderator.`,
      messageType: 'system',
      createdAt: 'Just now',
    };

    set((state) => ({
      communities: state.communities.map((c) => {
        if (c.id !== communityId) return c;
        return {
          ...c,
          memberCount: Math.max(0, c.memberCount - 1),
          members: c.members.filter((m) => m.userId !== targetUserId),
        };
      }),
      messages: {
        ...state.messages,
        [communityId]: [...(state.messages[communityId] || []), modNotice],
      },
    }));

    try {
      await supabase
        .from('community_members')
        .delete()
        .eq('community_id', communityId)
        .eq('user_id', targetUserId);
    } catch {
      // optimistic state preserved
    }
  },

  updateMemberRole: async (communityId, targetUserId, targetName, newRole) => {
    const roleNotice: CommunityChatMessageItem = {
      id: `cmsg-${Date.now()}`,
      communityId,
      senderId: 'system',
      senderName: 'System',
      senderAvatar: '',
      content: `${targetName}'s role was updated to ${newRole.toUpperCase()}.`,
      messageType: 'system',
      createdAt: 'Just now',
    };

    set((state) => ({
      communities: state.communities.map((c) => {
        if (c.id !== communityId) return c;
        return {
          ...c,
          members: c.members.map((m) =>
            m.userId === targetUserId ? { ...m, role: newRole } : m
          ),
        };
      }),
      messages: {
        ...state.messages,
        [communityId]: [...(state.messages[communityId] || []), roleNotice],
      },
    }));

    try {
      await supabase
        .from('community_members')
        .update({ role: newRole })
        .eq('community_id', communityId)
        .eq('user_id', targetUserId);
    } catch {
      // optimistic state preserved
    }
  },

  toggleCommunityPrivacy: async (communityId) => {
    const target = get().communities.find((c) => c.id === communityId);
    if (!target) return;
    const nextType = target.type === 'public' ? 'private' : 'public';

    set((state) => ({
      communities: state.communities.map((c) =>
        c.id === communityId ? { ...c, type: nextType } : c
      ),
    }));

    try {
      if (!communityId.startsWith('comm-')) {
        await supabase
          .from('communities')
          .update({ type: nextType })
          .eq('id', communityId);
      }
    } catch {
      // optimistic state preserved
    }
  },

  deleteCommunity: async (communityId) => {
    set((state) => ({
      communities: state.communities.filter((c) => c.id !== communityId),
      activeCommunityId: state.activeCommunityId === communityId ? null : state.activeCommunityId,
    }));

    try {
      if (!communityId.startsWith('comm-')) {
        await supabase.from('communities').delete().eq('id', communityId);
      }
    } catch {
      // optimistic state preserved
    }
  },

  initCommunityRealtime: (communityId, currentUserId) => {
    const { activeChannel } = get();
    if (activeChannel) {
      supabase.removeChannel(activeChannel);
    }

    try {
      const channel = supabase
        .channel(`community_${communityId}`)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'community_messages',
            filter: `community_id=eq.${communityId}`,
          },
          (payload) => {
            const incoming = payload.new as CommunityMessage;
            if (incoming.sender_id !== currentUserId) {
              const community = get().communities.find((c) => c.id === communityId);
              const member = community?.members.find((m) => m.userId === incoming.sender_id);
              const timeStr = new Intl.DateTimeFormat('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true,
              }).format(new Date(incoming.created_at));

              const formatted: CommunityChatMessageItem = {
                id: incoming.id,
                communityId: incoming.community_id,
                senderId: incoming.sender_id,
                senderName: member?.name || 'Member',
                senderAvatar: member?.avatar || '',
                senderRole: member?.role || 'member',
                content: incoming.content,
                messageType: incoming.message_type,
                createdAt: timeStr,
              };

              set((state) => ({
                messages: {
                  ...state.messages,
                  [communityId]: [...(state.messages[communityId] || []), formatted],
                },
              }));
            }
          }
        )
        .on(
          'postgres_changes',
          {
            event: 'DELETE',
            schema: 'public',
            table: 'community_messages',
            filter: `community_id=eq.${communityId}`,
          },
          (payload) => {
            const deletedId = (payload.old as { id: string }).id;
            set((state) => ({
              messages: {
                ...state.messages,
                [communityId]: (state.messages[communityId] || []).filter(
                  (m) => m.id !== deletedId
                ),
              },
            }));
          }
        )
        .subscribe();

      set({ activeChannel: channel });
    } catch {
      // realtime handled gracefully
    }
  },

  cleanupCommunityRealtime: () => {
    const { activeChannel } = get();
    if (activeChannel) {
      supabase.removeChannel(activeChannel);
      set({ activeChannel: null });
    }
  },
}));
