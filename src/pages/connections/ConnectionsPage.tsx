import React, { useState, useMemo, useEffect } from 'react';
import { Card, Input, Button, Avatar, Badge } from '@/components/ui';
import { ScrollReveal } from '@/components/animations';
import { useAuthStore } from '@/stores/authStore';
import { useConnectionStore, type ExtendedConnectionItem } from '@/stores/connectionStore';
import { toast } from 'sonner';
import {
  Users,
  Heart,
  MessageCircle,
  Check,
  X,
  Search,
  MapPin,
  Briefcase,
  Clock,
  UserCheck,
  UserMinus,
  Inbox,
  Send,
  Eye,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export const ConnectionsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const {
    connections,
    activeTab,
    setActiveTab,
    fetchConnections,
    acceptRequest,
    declineRequest,
    cancelRequest,
    removeConnection,
  } = useConnectionStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [inspectItem, setInspectItem] = useState<ExtendedConnectionItem | null>(null);

  useEffect(() => {
    if (user?.id) {
      fetchConnections(user.id);
    }
  }, [user, fetchConnections]);

  // Tab counts
  const mutualMatches = useMemo(
    () => connections.filter((c) => c.status === 'mutual_match'),
    [connections]
  );

  const activeConnected = useMemo(
    () => connections.filter((c) => c.status === 'accepted'),
    [connections]
  );

  const receivedRequests = useMemo(
    () => connections.filter((c) => c.status === 'pending' && c.isIncoming === true),
    [connections]
  );

  const sentRequests = useMemo(
    () => connections.filter((c) => c.status === 'pending' && c.isIncoming === false),
    [connections]
  );

  // Active items based on selected tab and search
  const currentList = useMemo(() => {
    let list: ExtendedConnectionItem[] = [];
    if (activeTab === 'matches') list = mutualMatches;
    else if (activeTab === 'connected') list = activeConnected;
    else if (activeTab === 'received') list = receivedRequests;
    else if (activeTab === 'sent') list = sentRequests;

    if (!searchQuery.trim()) return list;

    const q = searchQuery.toLowerCase();
    return list.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.occupation.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        c.college.toLowerCase().includes(q)
    );
  }, [activeTab, mutualMatches, activeConnected, receivedRequests, sentRequests, searchQuery]);

  const handleAccept = async (item: ExtendedConnectionItem) => {
    await acceptRequest(item.id);
    toast.success(`You are now connected with ${item.name}!`);
  };

  const handleDecline = async (item: ExtendedConnectionItem) => {
    await declineRequest(item.id);
    toast.info(`Declined request from ${item.name}.`);
  };

  const handleCancel = async (item: ExtendedConnectionItem) => {
    await cancelRequest(item.id);
    toast.info(`Cancelled request sent to ${item.name}.`);
  };

  const handleRemove = async (item: ExtendedConnectionItem) => {
    await removeConnection(item.id);
    toast.info(`Disconnected from ${item.name}.`);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-[rgba(245,239,226,0.45)] mb-1">
            Network
          </p>
          <h1 className="font-display font-normal text-3xl sm:text-4xl text-[#f5efe2] uppercase tracking-[-0.01em] leading-none">
            Connections &amp; Mutual Matches
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1.5">
            Manage your matched flatmates, confirmed connections, and requests.
          </p>
        </div>

        <Link to="/discover">
          <Button
            variant="primary"
            size="sm"
            icon={<Search className="w-3.5 h-3.5" />}
          >
            Find New People
          </Button>
        </Link>
      </div>

      {/* 2. Tabs Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-1.5 rounded-2xl bg-dark-card border border-dark-border">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {[
            {
              id: 'matches',
              label: 'Mutual Matches',
              count: mutualMatches.length,
              icon: Heart,
            },
            {
              id: 'connected',
              label: 'Active Connected',
              count: activeConnected.length,
              icon: UserCheck,
            },
            {
              id: 'received',
              label: 'Received Requests',
              count: receivedRequests.length,
              icon: Inbox,
            },
            {
              id: 'sent',
              label: 'Sent Requests',
              count: sentRequests.length,
              icon: Send,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#f5efe2] text-[#151510]'
                  : 'text-text-secondary hover:text-[#f5efe2]'
              }`}
            >
              <tab.icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                  activeTab === tab.id
                    ? 'bg-dark-base/30 text-dark-base font-bold'
                    : 'bg-dark-elevated text-gold-primary'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* In-tab search */}
        <div className="w-full sm:w-64 pt-2 sm:pt-0">
          <Input
            placeholder="Search connections..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            icon={<Search className="w-3.5 h-3.5" />}
            className="py-2 text-xs"
          />
        </div>
      </div>

      {/* 3. Items List */}
      <div className="space-y-4">
        {currentList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentList.map((item) => (
              <ScrollReveal key={item.id}>
                <Card
                  variant="default"
                  padding="md"
                  className="bg-[#090908] border-[rgba(245,239,226,0.12)] hover:border-[rgba(245,239,226,0.28)] flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    {/* Top Status & Score */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={item.connectionType === 'roommate' ? 'gold' : 'info'}
                          size="sm"
                        >
                          {item.connectionType === 'roommate' ? 'Roommate' : 'Friend'}
                        </Badge>
                        <span className="text-[11px] text-text-tertiary">
                          {item.createdAt}
                        </span>
                      </div>

                      <span className="font-mono text-xs font-medium text-[#f5efe2]">
                        {item.compatibilityScore}% Match
                      </span>
                    </div>

                    {/* User Info Header */}
                    <div className="flex items-center gap-3.5">
                      <Avatar
                        src={item.avatar}
                        name={item.name}
                        size="xl"
                        ring
                      />
                      <div className="space-y-0.5 min-w-0 flex-1">
                        <h3 className="font-bold font-heading text-base text-white truncate group-hover:text-gold-light transition-colors">
                          {item.name}, {item.age}
                        </h3>
                        <p className="text-xs text-text-secondary truncate flex items-center gap-1.5">
                          <Briefcase className="w-3 h-3 text-gold-primary/80 shrink-0" />
                          <span>{item.occupation}</span>
                        </p>
                        <p className="text-[11px] text-text-tertiary truncate flex items-center gap-1.5">
                          <MapPin className="w-3 h-3 text-gold-primary shrink-0" />
                          <span>{item.location}</span>
                        </p>
                      </div>
                    </div>

                    {/* Compatibility Highlights */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {item.highlights.map((h, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md text-[11px] bg-dark-elevated text-text-secondary border border-dark-border/50"
                        >
                          ✓ {h}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Action Buttons based on Tab */}
                  <div className="pt-3 border-t border-dark-border/50 flex items-center justify-between gap-2">
                    {/* Tab: Mutual Matches */}
                    {activeTab === 'matches' && (
                      <>
                        <Button
                          variant="primary"
                          size="sm"
                          fullWidth
                          icon={<MessageCircle className="w-3.5 h-3.5" />}
                          onClick={() => navigate('/messages')}
                          glow
                        >
                          Message Now
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setInspectItem(item)}
                          icon={<Eye className="w-3.5 h-3.5" />}
                        >
                          Details
                        </Button>
                      </>
                    )}

                    {/* Tab: Active Connected */}
                    {activeTab === 'connected' && (
                      <>
                        <Button
                          variant="primary"
                          size="sm"
                          icon={<MessageCircle className="w-3.5 h-3.5" />}
                          onClick={() => navigate('/messages')}
                        >
                          Chat
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setInspectItem(item)}
                        >
                          Profile
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemove(item)}
                          className="text-text-muted hover:text-error hover:bg-error/10"
                        >
                          <UserMinus className="w-3.5 h-3.5" />
                        </Button>
                      </>
                    )}

                    {/* Tab: Received Requests */}
                    {activeTab === 'received' && (
                      <>
                        <Button
                          variant="primary"
                          size="sm"
                          fullWidth
                          icon={<Check className="w-3.5 h-3.5" />}
                          onClick={() => handleAccept(item)}
                        >
                          Accept
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          fullWidth
                          icon={<X className="w-3.5 h-3.5" />}
                          onClick={() => handleDecline(item)}
                        >
                          Decline
                        </Button>
                      </>
                    )}

                    {/* Tab: Sent Requests */}
                    {activeTab === 'sent' && (
                      <>
                        <span className="text-xs text-text-tertiary flex items-center gap-1.5 font-medium">
                          <Clock className="w-3.5 h-3.5 text-gold-primary" />
                          Awaiting response...
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCancel(item)}
                          className="text-text-tertiary hover:text-error"
                        >
                          Cancel Request
                        </Button>
                      </>
                    )}
                  </div>
                </Card>
              </ScrollReveal>
            ))}
          </div>
        ) : (
          /* Empty State */
          <Card variant="glass" className="py-16 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-gold-primary/10 border border-gold-primary/20 flex items-center justify-center mx-auto text-gold-primary">
              <Users className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold font-heading text-lg text-white">
                No items in {activeTab.replace('_', ' ').toUpperCase()}
              </h3>
              <p className="text-xs text-text-secondary max-w-sm mx-auto">
                {activeTab === 'matches' &&
                  'Start liking profiles in Discover! When someone likes you back, they will appear here.'}
                {activeTab === 'connected' &&
                  'You haven’t established direct connections yet. Send requests from the Discover section.'}
                {activeTab === 'received' &&
                  'No incoming connection requests at the moment. Keep your profile active!'}
                {activeTab === 'sent' &&
                  'You currently have no pending sent invitations.'}
              </p>
            </div>
            <Link to="/discover">
              <Button variant="primary" size="sm" icon={<Search className="w-3.5 h-3.5" />}>
                Explore Roommate Discovery
              </Button>
            </Link>
          </Card>
        )}
      </div>

      {/* 4. INSPECT MODAL */}
      {inspectItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-base/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md bg-dark-card border border-gold-primary/30 rounded-3xl p-6 space-y-5 shadow-2xl">
            <button
              onClick={() => setInspectItem(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-dark-elevated text-text-tertiary hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3.5">
              <Avatar src={inspectItem.avatar} name={inspectItem.name} size="xl" ring />
              <div>
                <h3 className="text-lg font-bold font-heading text-white">
                  {inspectItem.name}, {inspectItem.age}
                </h3>
                <p className="text-xs text-text-secondary">{inspectItem.occupation}</p>
                <p className="text-[11px] text-text-tertiary">{inspectItem.location}</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-dark-elevated border border-dark-border text-xs space-y-2">
              <span className="font-semibold text-gold-light block">Why you connected:</span>
              <ul className="space-y-1 text-text-secondary">
                {inspectItem.highlights.map((h, i) => (
                  <li key={i} className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-success shrink-0" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Button
              variant="primary"
              size="md"
              fullWidth
              icon={<MessageCircle className="w-4 h-4" />}
              onClick={() => {
                setInspectItem(null);
                navigate('/messages');
              }}
            >
              Start Conversation
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConnectionsPage;
