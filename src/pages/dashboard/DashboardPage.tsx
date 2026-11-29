import React, { useState, useEffect } from 'react';
import { Card, Button, Avatar } from '@/components/ui';
import { ScrollReveal } from '@/components/animations';
import { useAuthStore } from '@/stores/authStore';
import { useProfileStore } from '@/stores/profileStore';
import { toast } from 'sonner';
import {
  Search,
  Users,
  MapPin,
  Clock,
  Heart,
  UserPlus,
  Check,
  Plus,
  ChevronRight,
  Bell,
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface RecommendedRoommate {
  id: string;
  name: string;
  age: number;
  avatar: string;
  occupation: string;
  college: string;
  location: string;
  budget: number;
  roomType: string;
  compatibilityScore: number;
  highlights: string[];
  lookingFor: string;
  isLiked: boolean;
  isConnected: boolean;
}

interface ActivityItem {
  id: string;
  title: string;
  category: string;
  date: string;
  time: string;
  location: string;
  participantsCount: number;
  maxParticipants: number;
  creatorName: string;
  creatorAvatar: string;
  isJoined: boolean;
}

interface CommunityItem {
  id: string;
  name: string;
  category: string;
  memberCount: number;
  description: string;
  isMember: boolean;
}

interface ConversationPreview {
  id: string;
  name: string;
  avatar: string;
  lastMessage: string;
  time: string;
  unread: number;
  online: boolean;
}

export const DashboardPage: React.FC = () => {
  const { user } = useAuthStore();
  const { profile, fetchProfile } = useProfileStore();

  useEffect(() => {
    if (user?.id) {
      fetchProfile(user.id);
    }
  }, [user, fetchProfile]);

  // Recommended Roommates State
  const [recommendations, setRecommendations] = useState<RecommendedRoommate[]>([
    {
      id: 'rec-1',
      name: 'Rohan Sharma',
      age: 23,
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200',
      occupation: 'Software Engineer at Cisco',
      college: 'PES University',
      location: 'HSR Layout, Bengaluru',
      budget: 14000,
      roomType: 'Private Room',
      compatibilityScore: 96,
      highlights: ['Non-Smoker', 'Early Riser', 'Clean & Tidy', 'Fitness'],
      lookingFor: 'Roommate',
      isLiked: false,
      isConnected: false,
    },
    {
      id: 'rec-2',
      name: 'Ananya Verma',
      age: 22,
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
      occupation: 'Product Designer at Razorpay',
      college: 'NIFT Bengaluru',
      location: 'Koramangala 4th Block',
      budget: 16000,
      roomType: 'Private Room',
      compatibilityScore: 93,
      highlights: ['Vegetarian', 'Quiet Hours', 'Weekend Treks', 'Minimalist'],
      lookingFor: 'Roommate',
      isLiked: false,
      isConnected: false,
    },
    {
      id: 'rec-3',
      name: 'Kabir Mehta',
      age: 24,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
      occupation: 'Data Scientist at Fractal',
      college: 'IIT Madras',
      location: 'Indiranagar, Bengaluru',
      budget: 15000,
      roomType: 'Shared 2BHK',
      compatibilityScore: 89,
      highlights: ['Non-Smoker', 'Office Schedule', 'Board Games', 'Equal Split'],
      lookingFor: 'Roommate & Friend',
      isLiked: true,
      isConnected: false,
    },
  ]);

  // Activities State
  const [activities, setActivities] = useState<ActivityItem[]>([
    {
      id: 'act-1',
      title: 'Sunrise Trek to Nandi Hills',
      category: 'Trekking & Outdoors',
      date: 'Tomorrow, 29 Nov',
      time: '05:30 AM',
      location: 'Meeting point: Hebbal Flyover',
      participantsCount: 5,
      maxParticipants: 8,
      creatorName: 'Vikram Joshi',
      creatorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150',
      isJoined: true,
    },
    {
      id: 'act-2',
      title: 'Weekend Badminton Doubles Match',
      category: 'Sports & Fitness',
      date: 'Sunday, 30 Nov',
      time: '05:00 PM',
      location: 'Play9 Badminton Arena, HSR',
      participantsCount: 3,
      maxParticipants: 4,
      creatorName: 'Siddharth Roy',
      creatorAvatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=150',
      isJoined: false,
    },
    {
      id: 'act-3',
      title: 'Board Game & Chai Night',
      category: 'Social & Fun',
      date: 'Next Saturday',
      time: '07:30 PM',
      location: 'Dices & Slices Cafe, Koramangala',
      participantsCount: 6,
      maxParticipants: 8,
      creatorName: 'Priya Iyer',
      creatorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
      isJoined: false,
    },
  ]);

  // Communities State
  const [communities, setCommunities] = useState<CommunityItem[]>([
    {
      id: 'comm-1',
      name: 'Bengaluru Tech & Builders',
      category: 'Technology',
      memberCount: 468,
      description: 'Engineers, designers & founders sharing flats and weekend hack nights.',
      isMember: true,
    },
    {
      id: 'comm-2',
      name: 'Koramangala Flatmates Network',
      category: 'Roommate Discovery',
      memberCount: 820,
      description: 'Dedicated to verified rooms, sublets & roommates in Koramangala.',
      isMember: false,
    },
    {
      id: 'comm-3',
      name: 'Weekend Trekkers & Wanderers',
      category: 'Outdoors',
      memberCount: 310,
      description: 'Explore Karnataka peaks, trails, and spontaneous weekend road trips.',
      isMember: false,
    },
  ]);

  // Recent Conversations
  const [conversations] = useState<ConversationPreview[]>([
    {
      id: 'conv-1',
      name: 'Rohan Sharma',
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200',
      lastMessage: 'Hey! Are you free for a flat visit in HSR this Saturday?',
      time: '12:45 PM',
      unread: 1,
      online: true,
    },
    {
      id: 'conv-2',
      name: 'Ananya Verma',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
      lastMessage: 'Sounds great! The rent includes high-speed WiFi and water bill.',
      time: 'Yesterday',
      unread: 0,
      online: false,
    },
  ]);

  // Actions
  const handleLike = (id: string) => {
    setRecommendations((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          const nextState = !r.isLiked;
          if (nextState) toast.success(`Saved ${r.name}'s profile.`);
          return { ...r, isLiked: nextState };
        }
        return r;
      })
    );
  };

  const handleConnect = (id: string, name: string) => {
    setRecommendations((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          toast.success(`Connection request sent to ${name}.`);
          return { ...r, isConnected: true };
        }
        return r;
      })
    );
  };

  const toggleJoinActivity = (id: string, title: string) => {
    setActivities((prev) =>
      prev.map((act) => {
        if (act.id === id) {
          const newStatus = !act.isJoined;
          if (newStatus) {
            toast.success(`Joined "${title}".`);
            return {
              ...act,
              isJoined: true,
              participantsCount: act.participantsCount + 1,
            };
          } else {
            toast.info(`Left "${title}".`);
            return {
              ...act,
              isJoined: false,
              participantsCount: act.participantsCount - 1,
            };
          }
        }
        return act;
      })
    );
  };

  const toggleJoinCommunity = (id: string, name: string) => {
    setCommunities((prev) =>
      prev.map((comm) => {
        if (comm.id === id) {
          const nextState = !comm.isMember;
          if (nextState) {
            toast.success(`Joined ${name}.`);
            return { ...comm, isMember: true, memberCount: comm.memberCount + 1 };
          } else {
            toast.info(`Left ${name}.`);
            return { ...comm, isMember: false, memberCount: comm.memberCount - 1 };
          }
        }
        return comm;
      })
    );
  };

  const userName = profile?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || 'Friend';
  const completionPercent = profile?.profile_completion_percentage || (profile?.college ? 90 : 45);

  return (
    <div className="space-y-10 pb-12 max-w-7xl mx-auto">
      {/* 1. EDITORIAL WELCOME HEADER */}
      <ScrollReveal>
        <div className="rounded-2xl bg-[#090908] border border-[rgba(245,239,226,0.14)] p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2.5">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[rgba(245,239,226,0.48)] font-medium">
                Overview • {profile?.current_city || 'Bengaluru'}
              </p>
              <h1 className="font-display font-normal text-4xl sm:text-5xl lg:text-6xl leading-[0.94] tracking-[-0.012em] text-[#f5efe2] uppercase">
                Welcome back, {userName}.
              </h1>
              <p className="text-xs sm:text-sm text-[rgba(245,239,226,0.68)] max-w-xl leading-relaxed">
                3 verified roommate profiles match your rent range, daily schedule, and preferred neighbourhoods.
              </p>
            </div>

            {/* Profile Completion Module */}
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#10100e] border border-[rgba(245,239,226,0.12)] shrink-0 w-full lg:w-auto">
              <div className="relative w-13 h-13 flex items-center justify-center shrink-0">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-[rgba(245,239,226,0.12)]"
                    strokeWidth="2.5"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-[#f5efe2] transition-all duration-1000 ease-out"
                    strokeDasharray={`${completionPercent}, 100`}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <span className="absolute font-mono text-[11px] font-medium text-[#f5efe2]">
                  {completionPercent}%
                </span>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-medium text-[#f5efe2]">
                  {completionPercent === 100 ? 'Profile Complete' : 'Profile Strength'}
                </p>
                <p className="text-[11px] text-[rgba(245,239,226,0.5)]">
                  {completionPercent === 100
                    ? 'Full visibility on Discovery'
                    : 'Add habits for finer matches'}
                </p>
                {completionPercent < 100 && (
                  <Link
                    to="/onboarding"
                    className="inline-flex items-center gap-1 text-[11px] text-[#f5efe2] underline underline-offset-4 hover:opacity-80 font-medium"
                  >
                    Complete Preferences
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Quick Action Pills */}
          <div className="flex flex-wrap items-center gap-2.5 pt-6 mt-6 border-t border-[rgba(245,239,226,0.1)]">
            <Link to="/discover">
              <Button variant="primary" size="sm" icon={<Search className="w-3.5 h-3.5" />}>
                Discover Roommates
              </Button>
            </Link>

            <Link to="/activities">
              <Button variant="secondary" size="sm" icon={<Plus className="w-3.5 h-3.5" />}>
                Create Activity
              </Button>
            </Link>

            <Link to="/communities">
              <Button variant="secondary" size="sm" icon={<Users className="w-3.5 h-3.5" />}>
                Join Communities
              </Button>
            </Link>

            <Link to="/connections">
              <Button variant="outline" size="sm">
                View Matches
              </Button>
            </Link>
          </div>
        </div>
      </ScrollReveal>

      {/* 2. CURATED MATCHES */}
      <section className="space-y-5">
        <div className="flex items-end justify-between border-b border-[rgba(245,239,226,0.1)] pb-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-[rgba(245,239,226,0.45)] mb-1">
              Curated Selection
            </p>
            <h2 className="font-display font-normal text-3xl sm:text-4xl tracking-[-0.01em] text-[#f5efe2] uppercase leading-none">
              Recommended Roommates
            </h2>
          </div>

          <Link
            to="/discover"
            className="hidden sm:inline-flex items-center gap-1 text-xs uppercase tracking-[0.14em] text-[rgba(245,239,226,0.68)] hover:text-[#f5efe2] transition-colors font-medium"
          >
            <span>Explore All</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {recommendations.map((roommate, idx) => (
            <ScrollReveal key={roommate.id} delay={idx * 0.06}>
              <Card
                variant="default"
                padding="none"
                className="overflow-hidden border-[rgba(245,239,226,0.12)] hover:border-[rgba(245,239,226,0.28)] flex flex-col justify-between bg-[#090908] transition-colors"
              >
                <div className="p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-full bg-[rgba(245,239,226,0.06)] border border-[rgba(245,239,226,0.16)] text-[#f5efe2] text-[11px] font-medium tracking-wide">
                      {roommate.compatibilityScore}% Match
                    </span>

                    <button
                      type="button"
                      onClick={() => handleLike(roommate.id)}
                      className={`p-2 rounded-full border transition-colors cursor-pointer ${
                        roommate.isLiked
                          ? 'bg-[#f5efe2] text-[#151510] border-[#f5efe2]'
                          : 'bg-transparent border-[rgba(245,239,226,0.14)] text-[rgba(245,239,226,0.55)] hover:text-[#f5efe2] hover:border-[rgba(245,239,226,0.35)]'
                      }`}
                      title={roommate.isLiked ? 'Saved' : 'Save profile'}
                    >
                      <Heart className={`w-3.5 h-3.5 ${roommate.isLiked ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  <div className="flex items-center gap-3.5">
                    <Avatar src={roommate.avatar} name={roommate.name} size="lg" />
                    <div className="space-y-0.5 min-w-0">
                      <h3 className="font-medium text-base text-[#f5efe2] truncate">
                        {roommate.name}, {roommate.age}
                      </h3>
                      <p className="text-xs text-[rgba(245,239,226,0.65)] truncate">
                        {roommate.occupation}
                      </p>
                      <p className="text-[11px] text-[rgba(245,239,226,0.45)] flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 shrink-0" />
                        {roommate.location}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-xl bg-[#10100e] border border-[rgba(245,239,226,0.08)] text-xs">
                    <div>
                      <span className="text-[rgba(245,239,226,0.45)] text-[10px] uppercase tracking-wider block">
                        Budget
                      </span>
                      <span className="font-medium text-[#f5efe2]">
                        ₹{roommate.budget.toLocaleString('en-IN')}/mo
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[rgba(245,239,226,0.45)] text-[10px] uppercase tracking-wider block">
                        Preference
                      </span>
                      <span className="text-[rgba(245,239,226,0.75)]">
                        {roommate.roomType}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {roommate.highlights.map((tag, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-0.5 rounded-full text-[11px] bg-[#121210] text-[rgba(245,239,226,0.72)] border border-[rgba(245,239,226,0.1)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="px-5 py-3.5 bg-[#0d0d0b] border-t border-[rgba(245,239,226,0.08)] flex items-center gap-2">
                  <Button
                    variant={roommate.isConnected ? 'secondary' : 'primary'}
                    size="sm"
                    fullWidth
                    icon={roommate.isConnected ? <Check className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
                    onClick={() => handleConnect(roommate.id, roommate.name)}
                    disabled={roommate.isConnected}
                  >
                    {roommate.isConnected ? 'Requested' : 'Connect'}
                  </Button>

                  <Link to={`/discover?user=${roommate.id}`} className="shrink-0">
                    <Button variant="outline" size="sm">
                      View
                    </Button>
                  </Link>
                </div>
              </Card>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* 3. TWO-COLUMN LAYOUT: ACTIVITIES & CONVERSATIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-end justify-between border-b border-[rgba(245,239,226,0.1)] pb-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-[rgba(245,239,226,0.45)] mb-1">
                Gatherings
              </p>
              <h2 className="font-display font-normal text-2xl sm:text-3xl text-[#f5efe2] uppercase leading-none">
                Upcoming Activities
              </h2>
            </div>
            <Link
              to="/activities"
              className="text-xs uppercase tracking-[0.14em] text-[rgba(245,239,226,0.65)] hover:text-[#f5efe2] transition-colors"
            >
              See all
            </Link>
          </div>

          <div className="space-y-3">
            {activities.map((act) => (
              <Card
                key={act.id}
                variant="default"
                padding="md"
                className="bg-[#090908] border-[rgba(245,239,226,0.12)] hover:border-[rgba(245,239,226,0.26)] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="uppercase tracking-[0.12em] text-[rgba(245,239,226,0.6)] font-medium">
                      {act.category}
                    </span>
                    <span className="text-[rgba(245,239,226,0.25)]">•</span>
                    <span className="text-[rgba(245,239,226,0.5)] flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {act.date} at {act.time}
                    </span>
                  </div>

                  <h3 className="font-medium text-base text-[#f5efe2] truncate">
                    {act.title}
                  </h3>

                  <p className="text-xs text-[rgba(245,239,226,0.62)] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 shrink-0 text-[rgba(245,239,226,0.45)]" />
                    <span>{act.location}</span>
                  </p>

                  <div className="flex items-center gap-3 text-xs text-[rgba(245,239,226,0.48)] pt-1">
                    <div className="flex items-center gap-1.5">
                      <Avatar src={act.creatorAvatar} name={act.creatorName} size="xs" />
                      <span>Hosted by {act.creatorName}</span>
                    </div>
                    <span>•</span>
                    <span className="text-[#f5efe2]">
                      {act.participantsCount}/{act.maxParticipants} joined
                    </span>
                  </div>
                </div>

                <div className="self-end sm:self-center shrink-0">
                  <Button
                    variant={act.isJoined ? 'secondary' : 'outline'}
                    size="sm"
                    icon={act.isJoined ? <Check className="w-3.5 h-3.5 text-success" /> : undefined}
                    onClick={() => toggleJoinActivity(act.id, act.title)}
                  >
                    {act.isJoined ? 'Joined' : 'Join'}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Right Column: Recent Direct Chats */}
        <div className="space-y-4">
          <div className="flex items-end justify-between border-b border-[rgba(245,239,226,0.1)] pb-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-[rgba(245,239,226,0.45)] mb-1">
                Inbox
              </p>
              <h2 className="font-display font-normal text-2xl sm:text-3xl text-[#f5efe2] uppercase leading-none">
                Conversations
              </h2>
            </div>
            <Link
              to="/messages"
              className="text-xs uppercase tracking-[0.14em] text-[rgba(245,239,226,0.65)] hover:text-[#f5efe2] transition-colors"
            >
              Open
            </Link>
          </div>

          <Card variant="default" padding="none" className="bg-[#090908] border-[rgba(245,239,226,0.12)] divide-y divide-[rgba(245,239,226,0.08)]">
            {conversations.map((chat) => (
              <Link
                key={chat.id}
                to={`/messages?id=${chat.id}`}
                className="flex items-center gap-3.5 p-4 hover:bg-white/[0.03] transition-colors group"
              >
                <Avatar
                  src={chat.avatar}
                  name={chat.name}
                  size="md"
                  status={chat.online ? 'online' : undefined}
                />
                <div className="flex-1 min-w-0 space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-medium text-xs text-[#f5efe2] truncate">
                      {chat.name}
                    </h4>
                    <span className="text-[10px] text-[rgba(245,239,226,0.45)] shrink-0">
                      {chat.time}
                    </span>
                  </div>
                  <p className="text-xs text-[rgba(245,239,226,0.62)] truncate">
                    {chat.lastMessage}
                  </p>
                </div>
                {chat.unread > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#f5efe2] text-[#151510] shrink-0">
                    {chat.unread}
                  </span>
                )}
              </Link>
            ))}
          </Card>

          <Card variant="default" padding="sm" className="bg-[#090908] border-[rgba(245,239,226,0.12)]">
            <div className="flex items-center gap-3 text-xs">
              <div className="p-2 rounded-full border border-[rgba(245,239,226,0.16)] text-[#f5efe2] shrink-0">
                <Bell className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-[#f5efe2]">Profile Activity</p>
                <p className="text-[11px] text-[rgba(245,239,226,0.6)]">
                  2 people in Koramangala saved your profile today.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* 4. COMMUNITIES */}
      <section className="space-y-4">
        <div className="flex items-end justify-between border-b border-[rgba(245,239,226,0.1)] pb-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-[rgba(245,239,226,0.45)] mb-1">
              Circles
            </p>
            <h2 className="font-display font-normal text-2xl sm:text-3xl text-[#f5efe2] uppercase leading-none">
              Suggested Communities
            </h2>
          </div>
          <Link
            to="/communities"
            className="text-xs uppercase tracking-[0.14em] text-[rgba(245,239,226,0.65)] hover:text-[#f5efe2] transition-colors"
          >
            Browse all
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {communities.map((comm) => (
            <Card
              key={comm.id}
              variant="default"
              padding="md"
              className="bg-[#090908] border-[rgba(245,239,226,0.12)] hover:border-[rgba(245,239,226,0.26)] flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="uppercase tracking-[0.14em] text-[rgba(245,239,226,0.55)] font-medium">
                    {comm.category}
                  </span>
                  <span className="text-[rgba(245,239,226,0.45)]">
                    {comm.memberCount} members
                  </span>
                </div>
                <h3 className="font-medium text-base text-[#f5efe2]">
                  {comm.name}
                </h3>
                <p className="text-xs text-[rgba(245,239,226,0.62)] leading-relaxed">
                  {comm.description}
                </p>
              </div>

              <Button
                variant={comm.isMember ? 'secondary' : 'outline'}
                size="sm"
                fullWidth
                icon={comm.isMember ? <Check className="w-3.5 h-3.5 text-success" /> : undefined}
                onClick={() => toggleJoinCommunity(comm.id, comm.name)}
              >
                {comm.isMember ? 'Joined' : 'Join Circle'}
              </Button>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
};

export default DashboardPage;
