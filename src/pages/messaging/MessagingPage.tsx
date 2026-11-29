import React, { useState, useEffect, useRef } from 'react';
import { Input, Button, Avatar } from '@/components/ui';
import { useAuthStore } from '@/stores/authStore';
import { useChatStore } from '@/stores/chatStore';
import {
  Search,
  Send,
  MapPin,
  CheckCheck,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';

const quickPrompts = [
  'Are you free to visit the flat this weekend?',
  'What is the security deposit & maintenance split?',
  'Does the apartment have high-speed WiFi and power backup?',
  'Do you cook at home or order food?',
];

export const MessagingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { user } = useAuthStore();
  const {
    conversations,
    activeConversationId,
    messages,
    setActiveConversation,
    sendMessage,
    initRealtime,
    cleanupRealtime,
  } = useChatStore();

  const [inputContent, setInputContent] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Check URL params for target conversation
  useEffect(() => {
    const targetId = searchParams.get('id');
    if (targetId && conversations.some((c) => c.id === targetId)) {
      setActiveConversation(targetId);
    }
  }, [searchParams, conversations, setActiveConversation]);

  // Subscribe to realtime for active conversation
  useEffect(() => {
    if (activeConversationId) {
      initRealtime(activeConversationId);
    }
    return () => {
      cleanupRealtime();
    };
  }, [activeConversationId, initRealtime, cleanupRealtime]);

  // Auto-scroll on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeConversationId]);

  const filteredConversations = conversations.filter(
    (c) =>
      c.participant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.participant.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeConv =
    conversations.find((c) => c.id === activeConversationId) || conversations[0];
  const activeMessageList = activeConv ? messages[activeConv.id] || [] : [];
  const totalUnread = conversations.reduce((sum, c) => sum + c.unreadCount, 0);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputContent.trim() || !activeConv) return;

    const text = inputContent.trim();
    setInputContent('');
    await sendMessage(activeConv.id, text, user?.id || 'self');
  };

  const sendQuickPrompt = async (prompt: string) => {
    if (!activeConv) return;
    await sendMessage(activeConv.id, prompt, user?.id || 'self');
  };

  return (
    <div className="max-w-5xl mx-auto w-full min-w-0 h-[calc(100vh-8.5rem)] min-h-[540px] flex flex-col rounded-2xl overflow-hidden border border-[rgba(245,239,226,0.14)] bg-[#090908] relative">
      {/* SINGLE FOCUSED CHAT ARENA (Option B — zero peeking/overlapping chats) */}
      {activeConv ? (
        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          {/* Active Chat Header */}
          <div className="shrink-0 px-4 sm:px-6 py-4 border-b border-[rgba(245,239,226,0.1)] flex items-center justify-between gap-3 bg-[#0c0c0a]">
            <div className="flex items-center gap-3.5 min-w-0">
              <Avatar
                src={activeConv.participant.avatar}
                name={activeConv.participant.name}
                size="md"
                status={activeConv.participant.online ? 'online' : undefined}
              />

              <div className="min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="font-medium text-sm sm:text-base text-[#f5efe2] truncate">
                    {activeConv.participant.name}
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-[rgba(245,239,226,0.06)] border border-[rgba(245,239,226,0.16)] text-[#f5efe2] text-[10px] font-medium whitespace-nowrap">
                    {activeConv.participant.compatibilityScore}% Match
                  </span>
                </div>
                <p className="text-[11px] text-[rgba(245,239,226,0.52)] flex items-center gap-1.5 truncate mt-0.5">
                  <span className="truncate">{activeConv.participant.occupation}</span>
                  <span>•</span>
                  <MapPin className="w-3 h-3 shrink-0" />
                  <span className="truncate">{activeConv.participant.location}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-[rgba(245,239,226,0.62)]">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    activeConv.participant.online ? 'bg-success' : 'bg-text-muted'
                  }`}
                />
                {activeConv.participant.online ? 'Active' : 'Offline'}
              </span>

              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[rgba(245,239,226,0.22)] hover:border-[#f5efe2] hover:bg-[#f5efe2] hover:text-[#151510] text-xs font-medium text-[#f5efe2] transition-colors cursor-pointer"
              >
                <Users className="w-3.5 h-3.5 shrink-0" />
                <span>Conversations ({conversations.length})</span>
                {totalUnread > 0 && (
                  <span className="w-2 h-2 rounded-full bg-success" />
                )}
              </button>
            </div>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 min-h-0 p-4 sm:p-6 overflow-y-auto space-y-4">
            {/* Minimal Privacy Banner */}
            <div className="py-2.5 px-4 rounded-xl bg-[#0e0e0c] border border-[rgba(245,239,226,0.08)] text-center max-w-md mx-auto">
              <p className="text-[11px] text-[rgba(245,239,226,0.68)] flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#f5efe2]/70" />
                <span>Private conversation with {activeConv.participant.name}</span>
              </p>
            </div>

            {activeMessageList.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.isSelf ? 'justify-end' : 'justify-start'} animate-fade-in`}
              >
                <div
                  className={`max-w-[82%] sm:max-w-lg rounded-2xl px-4 py-3 space-y-1.5 ${
                    msg.isSelf
                      ? 'bg-[#f5efe2] text-[#151510] rounded-br-sm'
                      : 'bg-[#141411] border border-[rgba(245,239,226,0.12)] text-[#f5efe2] rounded-bl-sm'
                  }`}
                >
                  <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap">
                    {msg.content}
                  </p>
                  <div
                    className={`flex items-center gap-1 text-[10px] ${
                      msg.isSelf ? 'justify-end text-[#151510]/65' : 'text-[rgba(245,239,226,0.45)]'
                    }`}
                  >
                    <span>{msg.createdAt}</span>
                    {msg.isSelf && <CheckCheck className="w-3.5 h-3.5 inline" />}
                  </div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Icebreaker Prompts (constrained cleanly inside min-w-0 container) */}
          <div className="shrink-0 w-full min-w-0 px-4 sm:px-6 py-2.5 bg-[#0b0b09] border-t border-[rgba(245,239,226,0.08)] overflow-x-auto flex items-center gap-2">
            <span className="text-[10px] uppercase font-medium tracking-[0.14em] text-[rgba(245,239,226,0.42)] whitespace-nowrap shrink-0">
              Prompts:
            </span>
            {quickPrompts.map((prompt, i) => (
              <button
                key={i}
                type="button"
                onClick={() => sendQuickPrompt(prompt)}
                className="px-3 py-1 rounded-full text-[11px] bg-[#121210] border border-[rgba(245,239,226,0.12)] text-[rgba(245,239,226,0.72)] hover:text-[#151510] hover:bg-[#f5efe2] hover:border-[#f5efe2] whitespace-nowrap transition-colors shrink-0 cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Message Input Bar (always crisp & unclipped) */}
          <form
            onSubmit={handleSend}
            className="shrink-0 px-4 sm:px-6 py-3.5 bg-[#0c0c0a] border-t border-[rgba(245,239,226,0.1)] flex items-center gap-3 min-w-0"
          >
            <input
              type="text"
              placeholder={`Message ${activeConv.participant.name}...`}
              value={inputContent}
              onChange={(e) => setInputContent(e.target.value)}
              className="flex-1 min-w-0 bg-[#121210] border border-[rgba(245,239,226,0.14)] rounded-full px-5 py-2.5 text-xs sm:text-sm text-[#f5efe2] placeholder:text-[rgba(245,239,226,0.35)] outline-none focus:border-[rgba(245,239,226,0.45)] transition-colors"
            />

            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={!inputContent.trim()}
              icon={<Send className="w-3.5 h-3.5" />}
              className="shrink-0"
            >
              Send
            </Button>
          </form>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
          <p className="text-sm text-[rgba(245,239,226,0.65)]">
            No conversation selected.
          </p>
          <Button variant="primary" size="md" onClick={() => setDrawerOpen(true)}>
            Browse Conversations
          </Button>
        </div>
      )}

      {/* SLIDE-OVER CONVERSATIONS DRAWER (Hidden unless toggled) */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex justify-end animate-fade-in"
          onClick={() => setDrawerOpen(false)}
        >
          <aside
            className="w-full sm:w-96 h-full bg-[#0b0b09] border-l border-[rgba(245,239,226,0.16)] flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="p-5 border-b border-[rgba(245,239,226,0.1)] space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[rgba(245,239,226,0.45)]">
                    Switch Thread
                  </p>
                  <h3 className="font-display font-normal text-2xl text-[#f5efe2] uppercase leading-tight">
                    Conversations ({conversations.length})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close conversations drawer"
                  className="p-2 rounded-full border border-[rgba(245,239,226,0.16)] text-[rgba(245,239,226,0.65)] hover:text-[#f5efe2] hover:border-[#f5efe2] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <Input
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                icon={<Search className="w-4 h-4" />}
                className="py-2 text-xs"
              />
            </div>

            {/* Scrollable List */}
            <div className="flex-1 overflow-y-auto divide-y divide-[rgba(245,239,226,0.08)]">
              {filteredConversations.length > 0 ? (
                filteredConversations.map((conv) => {
                  const isSelected = conv.id === activeConv?.id;

                  return (
                    <button
                      type="button"
                      key={conv.id}
                      onClick={() => {
                        setActiveConversation(conv.id);
                        setDrawerOpen(false);
                      }}
                      className={`w-full text-left flex items-center gap-3.5 p-4 transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[rgba(245,239,226,0.08)] border-l-2 border-[#f5efe2]'
                          : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <Avatar
                        src={conv.participant.avatar}
                        name={conv.participant.name}
                        size="md"
                        status={conv.participant.online ? 'online' : undefined}
                      />

                      <div className="flex-1 min-w-0 space-y-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-medium text-xs text-[#f5efe2] truncate">
                            {conv.participant.name}
                          </h4>
                          <span className="text-[10px] text-[rgba(245,239,226,0.45)] shrink-0">
                            {conv.lastMessageTime}
                          </span>
                        </div>

                        <p className="text-xs text-[rgba(245,239,226,0.62)] truncate">
                          {conv.lastMessage}
                        </p>

                        <p className="text-[10px] text-[rgba(245,239,226,0.45)] truncate pt-0.5">
                          {conv.participant.compatibilityScore}% Match • {conv.participant.location}
                        </p>
                      </div>

                      {conv.unreadCount > 0 && (
                        <span className="w-5 h-5 rounded-full bg-[#f5efe2] text-[#151510] text-[10px] font-medium flex items-center justify-center shrink-0">
                          {conv.unreadCount}
                        </span>
                      )}
                    </button>
                  );
                })
              ) : (
                <div className="p-8 text-center text-xs text-[rgba(245,239,226,0.5)]">
                  No conversations match your search.
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};

export default MessagingPage;
