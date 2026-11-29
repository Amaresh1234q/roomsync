import React, { useState, useMemo, useEffect } from 'react';
import { Card, Input, Button, Avatar, Badge } from '@/components/ui';
import { ScrollReveal } from '@/components/animations';
import { useAuthStore } from '@/stores/authStore';
import { useProfileStore } from '@/stores/profileStore';
import { useActivityStore, type ExtendedActivityItem } from '@/stores/activityStore';
import { toast } from 'sonner';
import {
  Calendar,
  MapPin,
  Clock,
  Plus,
  Search,
  Check,
  X,
  Trash2,
} from 'lucide-react';

const categories = [
  'All',
  'Sports & Cricket',
  'Badminton',
  'Trekking & Outdoors',
  'Gaming',
  'Fitness & Gym',
  'Movies & Cinema',
  'Travel & Roadtrips',
];

export const ActivitiesPage: React.FC = () => {
  const { user } = useAuthStore();
  const { profile } = useProfileStore();
  const {
    activities,
    selectedCategory,
    searchQuery,
    setSelectedCategory,
    setSearchQuery,
    fetchActivities,
    createActivity,
    joinActivity,
    leaveActivity,
    cancelActivity,
  } = useActivityStore();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [inspectActivity, setInspectActivity] = useState<ExtendedActivityItem | null>(null);

  // Create Form State
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<ExtendedActivityItem['category']>('Sports & Cricket');
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newMaxParticipants, setNewMaxParticipants] = useState(8);
  const [newDescription, setNewDescription] = useState('');

  useEffect(() => {
    if (user?.id) {
      fetchActivities(user.id);
    }
  }, [user, fetchActivities]);

  // Filter activities
  const filteredActivities = useMemo(() => {
    return activities.filter((act) => {
      if (selectedCategory !== 'All' && act.category !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          act.title.toLowerCase().includes(q) ||
          act.location.toLowerCase().includes(q) ||
          act.creatorName.toLowerCase().includes(q) ||
          act.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [activities, selectedCategory, searchQuery]);

  const handleJoinToggle = async (act: ExtendedActivityItem) => {
    const currentUserId = user?.id || 'self';
    const currentUserName = profile?.full_name || 'You';
    const currentUserAvatar = profile?.avatar_url || null;

    if (act.isJoined) {
      await leaveActivity(act.id, currentUserId);
      toast.info(`Left "${act.title}".`);
    } else {
      if (act.participants.length >= act.maxParticipants) {
        toast.error('This activity is already at full capacity!');
        return;
      }
      await joinActivity(act.id, currentUserId, currentUserName, currentUserAvatar);
      toast.success(`🎉 You joined "${act.title}"! See you there.`);
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newLocation.trim()) {
      toast.error('Please enter activity title and location.');
      return;
    }

    const currentUserId = user?.id || 'self';
    const currentUserName = profile?.full_name || 'You';
    const currentUserAvatar = profile?.avatar_url || '';

    await createActivity(
      {
        creatorId: currentUserId,
        creatorName: currentUserName,
        creatorAvatar: currentUserAvatar,
        title: newTitle.trim(),
        description: newDescription.trim(),
        category: newCategory,
        date: newDate || 'Upcoming Weekend',
        time: newTime || 'TBD',
        location: newLocation.trim(),
        maxParticipants: Number(newMaxParticipants) || 8,
      },
      currentUserId
    );

    toast.success('Activity created successfully! Opened for participants.');
    setShowCreateModal(false);
    setNewTitle('');
    setNewDescription('');
    setNewLocation('');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* 1. Header with Call to Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-[rgba(245,239,226,0.45)] mb-1">
            Events &amp; Outings
          </p>
          <h1 className="font-display font-normal text-3xl sm:text-4xl text-[#f5efe2] uppercase tracking-[-0.01em] leading-none">
            Discover &amp; Join Activities
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1.5">
            Connect over sports, fitness, trekking, gaming tournaments, and weekend roadtrips.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          icon={<Plus className="w-4 h-4" />}
          onClick={() => setShowCreateModal(true)}
        >
          Host an Activity
        </Button>
      </div>

      {/* 2. Filter Bar & Categories */}
      <div className="space-y-3">
        {/* Search */}
        <Card variant="glass" padding="sm" className="flex items-center gap-3">
          <div className="flex-1">
            <Input
              placeholder="Search activities by title, sport, area, or host..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              icon={<Search className="w-4 h-4" />}
              className="py-2.5 text-xs"
            />
          </div>
        </Card>

        {/* Categories Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#f5efe2] text-[#151510]'
                  : 'bg-[#090908] border border-[rgba(245,239,226,0.12)] text-text-secondary hover:text-[#f5efe2]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Activities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredActivities.length > 0 ? (
          filteredActivities.map((act) => {
            const isFull = act.participants.length >= act.maxParticipants;
            const progress = Math.min(100, Math.round((act.participants.length / act.maxParticipants) * 100));

            return (
              <ScrollReveal key={act.id}>
                <Card
                  variant="default"
                  padding="none"
                  className="overflow-hidden border-[rgba(245,239,226,0.12)] hover:border-[rgba(245,239,226,0.28)] flex flex-col justify-between bg-[#090908]"
                >
                  <div className="p-5 space-y-4">
                    {/* Top Bar: Category & Date */}
                    <div className="flex items-center justify-between">
                      <span className="px-3 py-1 rounded-full bg-gold-primary/10 border border-gold-primary/30 text-gold-light text-xs font-semibold">
                        {act.category}
                      </span>

                      <span className="text-xs text-text-tertiary flex items-center gap-1 font-mono">
                        <Clock className="w-3.5 h-3.5 text-gold-primary" />
                        {act.time}
                      </span>
                    </div>

                    {/* Title & Description */}
                    <div className="space-y-1.5">
                      <h3 className="font-bold font-heading text-lg text-white group-hover:text-gold-light transition-colors">
                        {act.title}
                      </h3>
                      <p className="text-xs text-text-secondary line-clamp-2 leading-relaxed">
                        {act.description}
                      </p>
                    </div>

                    {/* Meta: Date & Location */}
                    <div className="space-y-1.5 p-3 rounded-xl bg-dark-card/70 border border-dark-border/60 text-xs">
                      <div className="flex items-center gap-1.5 text-text-secondary">
                        <Calendar className="w-3.5 h-3.5 text-gold-primary shrink-0" />
                        <span className="font-medium text-white">{act.date}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-text-secondary">
                        <MapPin className="w-3.5 h-3.5 text-gold-primary shrink-0" />
                        <span className="truncate">{act.location}</span>
                      </div>
                    </div>

                    {/* Host & Participant Progress */}
                    <div className="space-y-2 pt-1">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <Avatar src={act.creatorAvatar} name={act.creatorName} size="xs" />
                          <span className="text-text-secondary">
                            Host: <strong className="text-white">{act.creatorName}</strong>
                          </span>
                        </div>
                        <span className="font-mono text-gold-light font-bold">
                          {act.participants.length}/{act.maxParticipants} Spots
                        </span>
                      </div>

                      {/* Participant Progress Bar */}
                      <div className="w-full h-1.5 rounded-full bg-dark-border overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-gold-dark to-gold-primary transition-all duration-300"
                          style={{ width: `${progress}%` }}
                        />
                      </div>

                      {/* Participant Avatar Cluster */}
                      <div
                        onClick={() => setInspectActivity(act)}
                        className="flex items-center gap-1.5 cursor-pointer pt-1 group-hover:underline"
                      >
                        <div className="flex -space-x-2 overflow-hidden">
                          {act.participants.slice(0, 4).map((p) => (
                            <Avatar
                              key={p.id}
                              src={p.avatar}
                              name={p.name}
                              size="xs"
                              className="border-2 border-dark-card"
                            />
                          ))}
                        </div>
                        <span className="text-[11px] text-text-tertiary">
                          View all participants →
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Card Action Footer */}
                  <div className="p-4 bg-dark-card/60 border-t border-dark-border/60 flex items-center gap-2">
                    <Button
                      variant={act.isJoined ? 'secondary' : 'primary'}
                      size="sm"
                      fullWidth
                      disabled={!act.isJoined && isFull}
                      icon={act.isJoined ? <Check className="w-3.5 h-3.5 text-success" /> : undefined}
                      onClick={() => handleJoinToggle(act)}
                    >
                      {act.isJoined ? 'Joined ✓ (Leave)' : isFull ? 'Activity Full' : 'Join Activity'}
                    </Button>

                    {act.isCreator && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => cancelActivity(act.id)}
                        className="text-text-muted hover:text-error"
                        title="Cancel this activity"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </Card>
              </ScrollReveal>
            );
          })
        ) : (
          <div className="col-span-full py-16 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-gold-primary/10 flex items-center justify-center mx-auto text-gold-primary">
              <Calendar className="w-7 h-7" />
            </div>
            <h3 className="font-bold font-heading text-lg text-white">
              No activities found in this category
            </h3>
            <p className="text-xs text-text-secondary max-w-sm mx-auto">
              Be the first to host an activity for your local flatmates!
            </p>
            <Button
              variant="primary"
              size="sm"
              icon={<Plus className="w-4 h-4" />}
              onClick={() => setShowCreateModal(true)}
            >
              Host Activity Now
            </Button>
          </div>
        )}
      </div>

      {/* 4. CREATE ACTIVITY MODAL */}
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
                <Calendar className="w-5 h-5 text-gold-primary" />
                Host a RoomSync Activity
              </h2>
              <p className="text-xs text-text-secondary">
                Invite flatmates & friends for sports, gaming, treks, or outings.
              </p>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <Input
                label="Activity Title *"
                placeholder="e.g. Sunday Box Cricket League / Sunrise Trek"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-text-secondary">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full bg-dark-card border border-dark-border rounded-xl px-3 py-2.5 text-xs text-text-primary outline-none focus:border-gold-primary/50"
                  >
                    {categories.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-text-secondary">Max Participants</label>
                  <input
                    type="number"
                    min={2}
                    max={50}
                    value={newMaxParticipants}
                    onChange={(e) => setNewMaxParticipants(Number(e.target.value))}
                    className="w-full bg-dark-card border border-dark-border rounded-xl px-3 py-2 text-xs text-text-primary outline-none focus:border-gold-primary/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Date"
                  type="text"
                  placeholder="e.g. Saturday, 6 Dec"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                />
                <Input
                  label="Time"
                  type="text"
                  placeholder="e.g. 06:00 PM"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                />
              </div>

              <Input
                label="Location / Meeting Point *"
                placeholder="e.g. Play9 Arena, HSR Layout / Metro Station"
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
                required
              />

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-text-secondary">Description & Notes</label>
                <textarea
                  rows={3}
                  placeholder="What should participants bring? Any rules or carpooling arrangements..."
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full bg-dark-card border border-dark-border rounded-xl p-3 text-xs text-text-primary outline-none focus:border-gold-primary/50 resize-none"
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
                  Publish Activity
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. PARTICIPANTS ROSTER MODAL */}
      {inspectActivity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-base/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md bg-dark-card border border-gold-primary/30 rounded-3xl p-6 space-y-5 shadow-2xl">
            <button
              onClick={() => setInspectActivity(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-dark-elevated text-text-tertiary hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <h3 className="text-lg font-bold font-heading text-white">
                {inspectActivity.title}
              </h3>
              <p className="text-xs text-text-secondary">
                {inspectActivity.participants.length} of {inspectActivity.maxParticipants} joined
              </p>
            </div>

            {/* Participants List */}
            <div className="space-y-2 max-h-60 overflow-y-auto divide-y divide-dark-border/40">
              {inspectActivity.participants.map((p) => (
                <div key={p.id} className="flex items-center justify-between py-2.5">
                  <div className="flex items-center gap-2.5">
                    <Avatar src={p.avatar} name={p.name} size="sm" />
                    <div>
                      <p className="text-xs font-semibold text-white">{p.name}</p>
                      <p className="text-[10px] text-text-tertiary">Joined {p.joinedAt}</p>
                    </div>
                  </div>
                  {p.id === inspectActivity.creatorId && (
                    <Badge variant="gold" size="sm">
                      Host
                    </Badge>
                  )}
                </div>
              ))}
            </div>

            <Button
              variant="secondary"
              size="sm"
              fullWidth
              onClick={() => setInspectActivity(null)}
            >
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ActivitiesPage;
