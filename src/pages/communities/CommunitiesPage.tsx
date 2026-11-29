import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Card, Input, Button, Avatar, Badge } from '@/components/ui';
import { ScrollReveal } from '@/components/animations';
import { useAuthStore } from '@/stores/authStore';
import { useProfileStore } from '@/stores/profileStore';
import {
  useCommunityStore,
  type ExtendedCommunityItem,
  type CommunityRole,
} from '@/stores/communityStore';
import { toast } from 'sonner';
import {
  Globe,
  Lock,
  Users,
  Plus,
  Search,
  MessageCircle,
  Shield,
  ShieldCheck,
  ShieldAlert,
  ArrowLeft,
  Send,
  Trash2,
  UserMinus,
  LogOut,
  X,
  Check,
  Clock,
  Crown,
} from 'lucide-react';

const communityCategories = [
  'All',
  'Roommate Discovery',
  'Technology',
  'Sports & Fitness',
  'Outdoors & Trekking',
  'Food & Cooking',
  'Networking',
  'Gaming',
];

export const CommunitiesPage: React.FC = () => {
  const { user } = useAuthStore();
  const { profile } = useProfileStore();
  const {
    communities,
    messages,
    activeCommunityId,
    setActiveCommunity,
    fetchCommunities,
    fetchCommunityMessages,
    createCommunity,
    joinCommunity,
    leaveCommunity,
    sendCommunityMessage,
    deleteCommunityMessage,
    removeMember,
    updateMemberRole,
    toggleCommunityPrivacy,
    deleteCommunity,
    initCommunityRealtime,
    cleanupCommunityRealtime,
  } = useCommunityStore();

  const currentUserId = user?.id || 'self';
  const currentUserName = profile?.full_name || user?.email?.split('@')[0] || 'You';
  const currentUserAvatar = profile?.avatar_url || null;

  // Discovery filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState<'all' | 'mine' | 'public' | 'private'>('all');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Create Community Modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Roommate Discovery');
  const [newType, setNewType] = useState<'public' | 'private'>('public');
  const [newDescription, setNewDescription] = useState('');

  // Group Chat & Members Sidebar state
  const [chatInput, setChatInput] = useState('');
  const [memberSearch, setMemberSearch] = useState('');
  const [showMobileMembers, setShowMobileMembers] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user?.id) {
      fetchCommunities(user.id);
    }
  }, [user, fetchCommunities]);

  // Load & subscribe to realtime when entering a community room
  useEffect(() => {
    if (activeCommunityId) {
      fetchCommunityMessages(activeCommunityId);
      initCommunityRealtime(activeCommunityId, currentUserId);
    }
    return () => {
      cleanupCommunityRealtime();
    };
  }, [
    activeCommunityId,
    currentUserId,
    fetchCommunityMessages,
    initCommunityRealtime,
    cleanupCommunityRealtime,
  ]);

  const activeCommunity = useMemo(
    () => communities.find((c) => c.id === activeCommunityId) || null,
    [communities, activeCommunityId]
  );

  const activeMessages = useMemo(
    () => (activeCommunityId ? messages[activeCommunityId] || [] : []),
    [messages, activeCommunityId]
  );

  // Auto-scroll group chat on new messages
  useEffect(() => {
    if (activeCommunityId) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeMessages.length, activeCommunityId]);

  // Filtered communities list
  const filteredCommunities = useMemo(() => {
    return communities.filter((c) => {
      if (filterTab === 'mine' && !c.isMember) return false;
      if (filterTab === 'public' && c.type !== 'public') return false;
      if (filterTab === 'private' && c.type !== 'private') return false;

      if (selectedCategory !== 'All' && c.category !== selectedCategory) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          c.name.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [communities, filterTab, selectedCategory, searchQuery]);

  // Filtered members inside active room
  const filteredMembers = useMemo(() => {
    if (!activeCommunity) return [];
    const members = activeCommunity.members;
    if (!memberSearch.trim()) return members;
    const q = memberSearch.toLowerCase();
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q)
    );
  }, [activeCommunity, memberSearch]);

  const handleJoin = async (comm: ExtendedCommunityItem) => {
    const result = await joinCommunity(comm.id, {
      id: currentUserId,
      name: currentUserName,
      avatar: currentUserAvatar,
    });

    if (result === 'requested') {
      toast.success(`Access request sent to ${comm.name} admins.`);
    } else {
      toast.success(`Joined "${comm.name}"!`);
      setActiveCommunity(comm.id);
    }
  };

  const handleLeave = async (comm: ExtendedCommunityItem) => {
    await leaveCommunity(comm.id, currentUserId);
    toast.info(`You left "${comm.name}".`);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newDescription.trim()) {
      toast.error('Please enter a community name and description.');
      return;
    }

    const created = await createCommunity(
      {
        name: newName,
        description: newDescription,
        category: newCategory,
        type: newType,
      },
      {
        id: currentUserId,
        name: currentUserName,
        avatar: currentUserAvatar,
      }
    );

    toast.success(`Community "${created.name}" created! You are the Admin.`);
    setShowCreateModal(false);
    setNewName('');
    setNewDescription('');
    setActiveCommunity(created.id);
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCommunity || !chatInput.trim()) return;
    const text = chatInput.trim();
    setChatInput('');
    await sendCommunityMessage(activeCommunity.id, text, {
      id: currentUserId,
      name: currentUserName,
      avatar: currentUserAvatar,
    });
  };

  const handleDeleteMessage = async (msgId: string) => {
    if (!activeCommunity) return;
    await deleteCommunityMessage(activeCommunity.id, msgId);
    toast.info('Message removed.');
  };

  const handleRoleChange = async (
    targetUserId: string,
    targetName: string,
    currentRole: CommunityRole
  ) => {
    if (!activeCommunity) return;
    const nextRole: CommunityRole = currentRole === 'moderator' ? 'member' : 'moderator';
    await updateMemberRole(activeCommunity.id, targetUserId, targetName, nextRole);
    toast.success(
      nextRole === 'moderator'
        ? `Promoted ${targetName} to Moderator.`
        : `Changed ${targetName} to Member.`
    );
  };

  const handleRemoveMember = async (targetUserId: string, targetName: string) => {
    if (!activeCommunity) return;
    await removeMember(activeCommunity.id, targetUserId, targetName);
    toast.info(`Removed ${targetName} from ${activeCommunity.name}.`);
  };

  const canModerate =
    activeCommunity?.userRole === 'admin' || activeCommunity?.userRole === 'moderator';
  const isAdmin = activeCommunity?.userRole === 'admin';

  // =========================================================================
  // VIEW A: ACTIVE COMMUNITY GROUP CHAT & MODERATION WORKSPACE
  // =========================================================================
  if (activeCommunity) {
    return (
      <div className="max-w-7xl mx-auto h-[calc(100vh-8.5rem)] min-h-[560px] flex flex-col rounded-3xl overflow-hidden border border-gold-primary/25 shadow-2xl bg-dark-card/90 backdrop-blur-2xl">
        {/* Top Workspace Header */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-dark-border/60 bg-dark-base/80 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setActiveCommunity(null)}
              className="p-2 rounded-xl bg-dark-card border border-dark-border text-text-secondary hover:text-white hover:border-gold-primary/40 transition-all shrink-0"
              title="Back to all communities"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-bold font-heading text-base sm:text-lg text-white truncate">
                  {activeCommunity.name}
                </h2>
                <Badge
                  variant={activeCommunity.type === 'private' ? 'warning' : 'gold'}
                  size="sm"
                >
                  {activeCommunity.type === 'private' ? (
                    <span className="flex items-center gap-1">
                      <Lock className="w-3 h-3" /> Private
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <Globe className="w-3 h-3" /> Public
                    </span>
                  )}
                </Badge>
                {activeCommunity.userRole && activeCommunity.userRole !== 'member' && (
                  <Badge variant="success" size="sm" className="uppercase">
                    {activeCommunity.userRole}
                  </Badge>
                )}
              </div>
              <p className="text-[11px] text-text-tertiary truncate">
                {activeCommunity.category} • {activeCommunity.memberCount} members
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="secondary"
              size="sm"
              className="lg:hidden"
              icon={<Users className="w-3.5 h-3.5" />}
              onClick={() => setShowMobileMembers(!showMobileMembers)}
            >
              Members ({activeCommunity.members.length})
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="hidden sm:inline-flex text-text-tertiary hover:text-error"
              icon={<LogOut className="w-3.5 h-3.5" />}
              onClick={() => handleLeave(activeCommunity)}
            >
              Leave
            </Button>
          </div>
        </div>

        {/* Split Arena: Group Chat (Left) + Members & Moderation (Right) */}
        <div className="flex-1 flex overflow-hidden relative">
          {/* GROUP CHAT STREAM */}
          <div
            className={`flex-1 flex flex-col bg-dark-card/40 ${
              showMobileMembers ? 'hidden lg:flex' : 'flex'
            }`}
          >
            <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4">
              {/* Community Welcome Pin */}
              <div className="p-4 rounded-2xl bg-dark-elevated/70 border border-dark-border/60 space-y-1.5 max-w-xl mx-auto text-center">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-light">
                  <ShieldCheck className="w-4 h-4 text-gold-primary" />
                  <span>{activeCommunity.name} Channel</span>
                </div>
                <p className="text-xs text-text-secondary leading-relaxed">
                  {activeCommunity.description}
                </p>
              </div>

              {/* Message List */}
              {activeMessages.length > 0 ? (
                activeMessages.map((msg) => {
                  if (msg.messageType === 'system') {
                    return (
                      <div key={msg.id} className="flex justify-center py-1">
                        <span className="px-3 py-1 rounded-full bg-dark-elevated/80 border border-dark-border/50 text-[11px] text-text-tertiary">
                          {msg.content}
                        </span>
                      </div>
                    );
                  }

                  const isSelf =
                    msg.senderId === currentUserId || msg.senderId === 'self';
                  const canDeleteMsg = canModerate || isSelf;

                  return (
                    <div
                      key={msg.id}
                      className={`group flex items-start gap-3 ${
                        isSelf ? 'flex-row-reverse' : 'flex-row'
                      } animate-fade-in`}
                    >
                      <Avatar
                        src={msg.senderAvatar}
                        name={msg.senderName}
                        size="sm"
                        className="mt-1 shrink-0"
                      />

                      <div
                        className={`max-w-[80%] sm:max-w-lg space-y-1 ${
                          isSelf ? 'items-end flex flex-col' : ''
                        }`}
                      >
                        <div
                          className={`flex items-center gap-2 text-[11px] ${
                            isSelf ? 'flex-row-reverse' : ''
                          }`}
                        >
                          <span className="font-semibold text-white">
                            {isSelf ? 'You' : msg.senderName}
                          </span>
                          {msg.senderRole === 'admin' && (
                            <span className="px-1.5 py-0.2 rounded bg-gold-primary/20 text-gold-light text-[9px] font-bold uppercase border border-gold-primary/30">
                              Admin
                            </span>
                          )}
                          {msg.senderRole === 'moderator' && (
                            <span className="px-1.5 py-0.2 rounded bg-success/15 text-success text-[9px] font-bold uppercase border border-success/30">
                              Mod
                            </span>
                          )}
                          <span className="text-[10px] text-text-muted font-mono">
                            {msg.createdAt}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {isSelf && canDeleteMsg && (
                            <button
                              type="button"
                              onClick={() => handleDeleteMessage(msg.id)}
                              className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-text-muted hover:text-error hover:bg-error/10 transition-all"
                              title="Delete message"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}

                          <div
                            className={`rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed shadow-sm ${
                              isSelf
                                ? 'bg-gradient-to-br from-gold-primary/20 via-gold-dark/15 to-dark-elevated border border-gold-primary/30 text-white rounded-tr-none'
                                : 'bg-dark-elevated border border-dark-border/80 text-text-primary rounded-tl-none'
                            }`}
                          >
                            {msg.content}
                          </div>

                          {!isSelf && canDeleteMsg && (
                            <button
                              type="button"
                              onClick={() => handleDeleteMessage(msg.id)}
                              className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-text-muted hover:text-error hover:bg-error/10 transition-all"
                              title="Moderate: Delete message"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="py-12 text-center text-xs text-text-tertiary">
                  No messages yet. Say hello to start the conversation!
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Group Message Input */}
            <form
              onSubmit={handleSendChat}
              className="p-3.5 bg-dark-card border-t border-dark-border/60 flex items-center gap-2"
            >
              <input
                type="text"
                placeholder={`Message #${activeCommunity.name}...`}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-1 bg-dark-elevated border border-dark-border rounded-xl px-4 py-2.5 text-xs sm:text-sm text-text-primary placeholder:text-text-muted outline-none focus:border-gold-primary/50 focus:ring-1 focus:ring-gold-primary/20"
              />
              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={!chatInput.trim()}
                icon={<Send className="w-4 h-4" />}
                glow
              >
                Send
              </Button>
            </form>
          </div>

          {/* RIGHT SIDEBAR: MEMBERS & BASIC MODERATION */}
          <aside
            className={`w-full lg:w-80 border-l border-dark-border/60 bg-dark-base/80 flex flex-col ${
              showMobileMembers ? 'flex' : 'hidden lg:flex'
            }`}
          >
            <div className="p-4 border-b border-dark-border/50 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs uppercase tracking-wider font-bold text-gold-light flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-gold-primary" />
                  Members ({activeCommunity.members.length})
                </h3>
                {showMobileMembers && (
                  <button
                    onClick={() => setShowMobileMembers(false)}
                    className="lg:hidden text-xs text-gold-primary"
                  >
                    Back to Chat
                  </button>
                )}
              </div>

              <Input
                placeholder="Find member..."
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                icon={<Search className="w-3.5 h-3.5" />}
                className="py-1.5 text-xs"
              />
            </div>

            {/* Members Roster */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {filteredMembers.map((member) => {
                const isMemberSelf =
                  member.userId === currentUserId || member.userId === 'self';
                const canKick =
                  !isMemberSelf &&
                  ((isAdmin && member.role !== 'admin') ||
                    (activeCommunity.userRole === 'moderator' && member.role === 'member'));

                return (
                  <div
                    key={member.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-dark-card/60 border border-dark-border/50 hover:border-gold-primary/25 transition-all"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar src={member.avatar} name={member.name} size="sm" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-white truncate">
                            {isMemberSelf ? 'You' : member.name}
                          </span>
                          {member.role === 'admin' && (
                            <Crown className="w-3 h-3 text-gold-primary shrink-0" />
                          )}
                          {member.role === 'moderator' && (
                            <ShieldCheck className="w-3 h-3 text-success shrink-0" />
                          )}
                        </div>
                        <span className="text-[10px] text-text-tertiary capitalize block">
                          {member.role} • Joined {member.joinedAt}
                        </span>
                      </div>
                    </div>

                    {/* Moderation Controls */}
                    {canModerate && !isMemberSelf && (
                      <div className="flex items-center gap-1 shrink-0">
                        {isAdmin && member.role !== 'admin' && (
                          <button
                            type="button"
                            onClick={() =>
                              handleRoleChange(member.userId, member.name, member.role)
                            }
                            className="p-1.5 rounded-lg text-text-tertiary hover:text-gold-primary hover:bg-gold-primary/10 transition-colors"
                            title={
                              member.role === 'moderator'
                                ? 'Demote to Member'
                                : 'Promote to Moderator'
                            }
                          >
                            <Shield className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {canKick && (
                          <button
                            type="button"
                            onClick={() => handleRemoveMember(member.userId, member.name)}
                            className="p-1.5 rounded-lg text-text-tertiary hover:text-error hover:bg-error/10 transition-colors"
                            title="Remove member"
                          >
                            <UserMinus className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Admin Moderation Footer */}
            <div className="p-4 border-t border-dark-border/60 space-y-2.5 bg-dark-card/60">
              {isAdmin && (
                <div className="space-y-2 pb-2 border-b border-dark-border/40">
                  <p className="text-[10px] uppercase tracking-wider font-bold text-gold-primary flex items-center gap-1">
                    <ShieldAlert className="w-3 h-3" />
                    Admin Moderation
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="text-[11px]"
                      onClick={() => {
                        toggleCommunityPrivacy(activeCommunity.id);
                        toast.success(
                          `Community visibility set to ${
                            activeCommunity.type === 'public' ? 'Private' : 'Public'
                          }.`
                        );
                      }}
                    >
                      {activeCommunity.type === 'public' ? 'Make Private' : 'Make Public'}
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      className="text-[11px]"
                      onClick={() => {
                        deleteCommunity(activeCommunity.id);
                        toast.info(`Deleted community "${activeCommunity.name}".`);
                      }}
                    >
                      Delete Group
                    </Button>
                  </div>
                </div>
              )}

              <Button
                variant="secondary"
                size="sm"
                fullWidth
                icon={<LogOut className="w-3.5 h-3.5" />}
                onClick={() => handleLeave(activeCommunity)}
              >
                Leave Community
              </Button>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW B: COMMUNITIES DISCOVERY & DIRECTORY
  // =========================================================================
  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-[rgba(245,239,226,0.45)] mb-1">
            Local Circles
          </p>
          <h1 className="font-display font-normal text-3xl sm:text-4xl text-[#f5efe2] uppercase tracking-[-0.01em] leading-none">
            Communities &amp; Group Chat
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1.5">
            Join public or private groups by neighborhood and interests, meet verified peers, and chat live.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          icon={<Plus className="w-4 h-4" />}
          onClick={() => setShowCreateModal(true)}
        >
          Create Community
        </Button>
      </div>

      {/* 2. Search, Scope Tabs & Category Pills */}
      <div className="space-y-3">
        <Card variant="glass" padding="sm" className="space-y-3">
          <div className="flex flex-col md:flex-row items-center gap-3">
            <div className="flex-1 w-full">
              <Input
                placeholder="Search communities by name, topic, or area..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                icon={<Search className="w-4 h-4" />}
                className="py-2 text-xs"
              />
            </div>

            <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
              {[
                { id: 'all', label: 'All Groups' },
                { id: 'mine', label: 'My Communities' },
                { id: 'public', label: 'Public' },
                { id: 'private', label: 'Private' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setFilterTab(tab.id as any)}
                  className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    filterTab === tab.id
                      ? 'bg-[#f5efe2] text-[#151510]'
                      : 'bg-[#090908] border border-[rgba(245,239,226,0.12)] text-text-tertiary hover:text-[#f5efe2]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </Card>

        {/* Categories */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {communityCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-gold-primary/20 text-gold-light border border-gold-primary/40'
                  : 'bg-dark-card border border-dark-border text-text-secondary hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Communities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCommunities.length > 0 ? (
          filteredCommunities.map((comm) => (
            <ScrollReveal key={comm.id}>
              <Card
                variant="default"
                padding="none"
                className="overflow-hidden border-[rgba(245,239,226,0.12)] hover:border-[rgba(245,239,226,0.28)] flex flex-col justify-between bg-[#090908] h-full"
              >
                {/* Top Minimal Indicator Strip */}
                <div
                  className={`h-0.5 w-full ${
                    comm.isMember
                      ? 'bg-[#f5efe2]'
                      : 'bg-transparent'
                  }`}
                />

                <div className="p-5 space-y-4 flex-1">
                  {/* Privacy Type & Category */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-gold-primary/10 border border-gold-primary/25 text-gold-light text-[11px] font-semibold">
                      {comm.category}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {comm.userRole === 'admin' && (
                        <Badge variant="gold" size="sm">
                          Admin
                        </Badge>
                      )}
                      {comm.userRole === 'moderator' && (
                        <Badge variant="success" size="sm">
                          Mod
                        </Badge>
                      )}
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                          comm.type === 'private'
                            ? 'bg-warning/10 text-warning border-warning/25'
                            : 'bg-dark-elevated text-text-secondary border-dark-border'
                        }`}
                      >
                        {comm.type === 'private' ? (
                          <>
                            <Lock className="w-3 h-3" /> Private
                          </>
                        ) : (
                          <>
                            <Globe className="w-3 h-3" /> Public
                          </>
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Title & Description */}
                  <div className="space-y-1.5">
                    <h3 className="font-bold font-heading text-lg text-white group-hover:text-gold-light transition-colors">
                      {comm.name}
                    </h3>
                    <p className="text-xs text-text-secondary line-clamp-3 leading-relaxed">
                      {comm.description}
                    </p>
                  </div>

                  {/* Member Avatars & Count */}
                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center gap-2">
                      <div className="flex -space-x-2 overflow-hidden">
                        {comm.members.slice(0, 4).map((m) => (
                          <Avatar
                            key={m.id}
                            src={m.avatar}
                            name={m.name}
                            size="xs"
                            className="border-2 border-dark-card"
                          />
                        ))}
                      </div>
                      <span className="text-xs font-mono text-text-tertiary">
                        {comm.memberCount} members
                      </span>
                    </div>

                    <span className="text-[11px] text-text-muted">
                      by {comm.creatorName}
                    </span>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="p-4 bg-dark-card/60 border-t border-dark-border/60 flex items-center gap-2">
                  {comm.isMember ? (
                    <>
                      <Button
                        variant="primary"
                        size="sm"
                        fullWidth
                        icon={<MessageCircle className="w-3.5 h-3.5" />}
                        onClick={() => setActiveCommunity(comm.id)}
                      >
                        Open Group Chat
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleLeave(comm)}
                        className="text-text-tertiary hover:text-error shrink-0"
                        title="Leave community"
                      >
                        <LogOut className="w-4 h-4" />
                      </Button>
                    </>
                  ) : comm.type === 'private' ? (
                    <Button
                      variant={comm.hasRequested ? 'secondary' : 'outline'}
                      size="sm"
                      fullWidth
                      disabled={comm.hasRequested}
                      icon={
                        comm.hasRequested ? (
                          <Clock className="w-3.5 h-3.5 text-gold-primary" />
                        ) : (
                          <Lock className="w-3.5 h-3.5" />
                        )
                      }
                      onClick={() => handleJoin(comm)}
                    >
                      {comm.hasRequested ? 'Access Requested' : 'Request to Join'}
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      fullWidth
                      icon={<Check className="w-3.5 h-3.5" />}
                      onClick={() => handleJoin(comm)}
                    >
                      Join Community
                    </Button>
                  )}
                </div>
              </Card>
            </ScrollReveal>
          ))
        ) : (
          <div className="col-span-full py-16 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-gold-primary/10 flex items-center justify-center mx-auto text-gold-primary">
              <Globe className="w-7 h-7" />
            </div>
            <h3 className="font-bold font-heading text-lg text-white">
              No communities match your filters
            </h3>
            <p className="text-xs text-text-secondary max-w-sm mx-auto">
              Start a new community around your neighborhood or favorite hobby.
            </p>
            <Button
              variant="primary"
              size="sm"
              icon={<Plus className="w-4 h-4" />}
              onClick={() => setShowCreateModal(true)}
            >
              Create Community
            </Button>
          </div>
        )}
      </div>

      {/* 4. CREATE COMMUNITY MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-base/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-lg bg-dark-card border border-gold-primary/30 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl">
            <button
              onClick={() => setShowCreateModal(false)}
              className="absolute top-5 right-5 p-2 rounded-full bg-dark-elevated text-text-tertiary hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <h2 className="text-xl font-bold font-heading text-white flex items-center gap-2">
                <Globe className="w-5 h-5 text-gold-primary" />
                Create a Community
              </h2>
              <p className="text-xs text-text-secondary">
                Build an interest-based group or local neighborhood circle with live chat.
              </p>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <Input
                label="Community Name *"
                placeholder="e.g. Indiranagar Evening Runners / BTM Flat Hunt"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
              />

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-text-secondary">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full bg-dark-card border border-dark-border rounded-xl px-3 py-2.5 text-xs text-text-primary outline-none focus:border-gold-primary/50"
                >
                  {communityCategories
                    .filter((c) => c !== 'All')
                    .map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                </select>
              </div>

              {/* Privacy Option */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-text-secondary">Privacy Type</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setNewType('public')}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      newType === 'public'
                        ? 'bg-gold-primary/15 border-gold-primary text-gold-light'
                        : 'bg-dark-elevated border-dark-border text-text-secondary'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold">
                      <Globe className="w-3.5 h-3.5" />
                      <span>Public Group</span>
                    </div>
                    <p className="text-[10px] text-text-tertiary mt-1">
                      Anyone on RoomSync can discover and join directly.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNewType('private')}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      newType === 'private'
                        ? 'bg-gold-primary/15 border-gold-primary text-gold-light'
                        : 'bg-dark-elevated border-dark-border text-text-secondary'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold">
                      <Lock className="w-3.5 h-3.5" />
                      <span>Private Group</span>
                    </div>
                    <p className="text-[10px] text-text-tertiary mt-1">
                      Requires admin approval before viewing chat or members.
                    </p>
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-text-secondary">
                  Description & Guidelines *
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe what this community is about and any basic group rules..."
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full bg-dark-card border border-dark-border rounded-xl p-3 text-xs text-text-primary outline-none focus:border-gold-primary/50 resize-none"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  icon={<Plus className="w-3.5 h-3.5" />}
                  glow
                >
                  Create Community
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CommunitiesPage;
