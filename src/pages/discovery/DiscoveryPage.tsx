import React, { useState, useMemo, useEffect } from 'react';
import { Card, Input, Button, Avatar, Badge } from '@/components/ui';
import { ScrollReveal } from '@/components/animations';
import { useAuthStore } from '@/stores/authStore';
import { useProfileStore } from '@/stores/profileStore';
import { calculateCompatibility } from '@/lib/matching';
import { toast } from 'sonner';
import {
  Search,
  MapPin,
  Heart,
  UserPlus,
  SlidersHorizontal,
  X,
  Check,
  Briefcase,
  GraduationCap,
  MessageCircle,
  Eye,
  Layers,
  LayoutGrid,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface DiscoveryCandidate {
  id: string;
  name: string;
  age: number;
  avatar: string;
  gender: string;
  occupation: string;
  college: string;
  city: string;
  location: string;
  bio: string;
  lookingFor: 'roommate' | 'friendship' | 'both';
  budget: number;
  roomType: 'private' | 'shared';
  furnished: string;
  moveInDate: string;
  lifestyle: {
    sleep_time: string;
    cleanliness: 'very_clean' | 'clean' | 'moderate' | 'relaxed';
    food_habits: 'vegetarian' | 'non_vegetarian' | 'vegan' | 'eggetarian';
    cooking_frequency: string;
    work_location: 'wfh' | 'office' | 'college' | 'hybrid';
    noise_tolerance: 'low' | 'medium' | 'high';
    personal_space: 'need_a_lot' | 'moderate' | 'very_social';
    guest_preferences: string;
    smoking: 'yes' | 'no';
    drinking: 'yes' | 'no' | 'occasionally';
    pet_preference: string;
  };
  interests: string[];
  alreadyLikedUser?: boolean; // If true, liking them creates a mutual match!
  compat?: ReturnType<typeof calculateCompatibility>;
}

const mockCandidates: DiscoveryCandidate[] = [
  {
    id: 'user-1',
    name: 'Rohan Sharma',
    age: 23,
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=300',
    gender: 'Male',
    occupation: 'Software Engineer at Cisco',
    college: 'PES University, Bengaluru',
    city: 'Bengaluru',
    location: 'HSR Layout Sector 2',
    bio: 'Calm developer, love clean spaces, early morning runs, and casual FIFA on weekends. Looking for someone easy-going and responsible.',
    lookingFor: 'roommate',
    budget: 14000,
    roomType: 'private',
    furnished: 'Furnished',
    moveInDate: 'Within 2 weeks',
    lifestyle: {
      sleep_time: '11:00 PM',
      cleanliness: 'very_clean',
      food_habits: 'non_vegetarian',
      cooking_frequency: 'Cook daily',
      work_location: 'hybrid',
      noise_tolerance: 'medium',
      personal_space: 'moderate',
      guest_preferences: 'Weekends only with notice',
      smoking: 'no',
      drinking: 'occasionally',
      pet_preference: 'Love pets',
    },
    interests: ['Coding & Tech', 'Gaming', 'Fitness & Gym', 'Badminton'],
    alreadyLikedUser: true,
  },
  {
    id: 'user-2',
    name: 'Ananya Verma',
    age: 22,
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=300',
    gender: 'Female',
    occupation: 'Product Designer at Razorpay',
    college: 'NIFT Bengaluru',
    city: 'Bengaluru',
    location: 'Koramangala 4th Block',
    bio: 'Design enthusiast who appreciates aesthetics and greenery. Love cooking Italian meals and exploring indie cafes in Koramangala.',
    lookingFor: 'both',
    budget: 16500,
    roomType: 'private',
    furnished: 'Furnished',
    moveInDate: 'Flexible',
    lifestyle: {
      sleep_time: '11:30 PM',
      cleanliness: 'clean',
      food_habits: 'vegetarian',
      cooking_frequency: 'Cook daily',
      work_location: 'office',
      noise_tolerance: 'low',
      personal_space: 'moderate',
      guest_preferences: 'Advance notice required',
      smoking: 'no',
      drinking: 'no',
      pet_preference: 'Have a pet',
    },
    interests: ['Photography', 'Cooking & Food', 'Travelling', 'Reading & Books'],
    alreadyLikedUser: false,
  },
  {
    id: 'user-3',
    name: 'Kabir Mehta',
    age: 24,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300',
    gender: 'Male',
    occupation: 'Data Scientist at Fractal',
    college: 'IIT Madras',
    city: 'Bengaluru',
    location: 'Indiranagar 100ft Road',
    bio: 'Big on board games, podcasts, and spontaneous road trips. Work from office mostly. Looking to share a comfortable 2BHK.',
    lookingFor: 'roommate',
    budget: 15000,
    roomType: 'shared',
    furnished: 'Furnished',
    moveInDate: 'Immediate',
    lifestyle: {
      sleep_time: '12:00 AM',
      cleanliness: 'clean',
      food_habits: 'eggetarian',
      cooking_frequency: 'Cook occasionally',
      work_location: 'office',
      noise_tolerance: 'medium',
      personal_space: 'very_social',
      guest_preferences: 'Flexible / Anytime',
      smoking: 'no',
      drinking: 'occasionally',
      pet_preference: 'Love pets',
    },
    interests: ['Board Games', 'Travelling', 'Trekking & Hiking', 'Cricket'],
    alreadyLikedUser: true,
  },
  {
    id: 'user-4',
    name: 'Pooja Nair',
    age: 23,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300',
    gender: 'Female',
    occupation: 'Architectural Consultant',
    college: 'RV College of Architecture',
    city: 'Bengaluru',
    location: 'Jayanagar 4th Block',
    bio: 'Architect, plant collector, and classical dancer. Looking for a neat and peaceful apartment with good natural sunlight.',
    lookingFor: 'roommate',
    budget: 13500,
    roomType: 'private',
    furnished: 'Semi / Unfurnished',
    moveInDate: 'Next Month',
    lifestyle: {
      sleep_time: '10:30 PM',
      cleanliness: 'very_clean',
      food_habits: 'vegetarian',
      cooking_frequency: 'Cook daily',
      work_location: 'hybrid',
      noise_tolerance: 'low',
      personal_space: 'need_a_lot',
      guest_preferences: 'Weekends only with notice',
      smoking: 'no',
      drinking: 'no',
      pet_preference: 'Prefer no pets',
    },
    interests: ['Music & Concerts', 'Photography', 'Reading & Books', 'Cooking & Food'],
    alreadyLikedUser: false,
  },
  {
    id: 'user-5',
    name: 'Devansh Kulkarni',
    age: 25,
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=300',
    gender: 'Male',
    occupation: 'Backend Engineer at Swiggy',
    college: 'NIT Surathkal',
    city: 'Bengaluru',
    location: 'Bellandur / Outer Ring Rd',
    bio: 'High energy, fitness enthusiast, early morning gym goer. Love tech debates, cycling around Sarjapur, and healthy meal prep.',
    lookingFor: 'both',
    budget: 18000,
    roomType: 'private',
    furnished: 'Furnished',
    moveInDate: 'Within 2 weeks',
    lifestyle: {
      sleep_time: '11:00 PM',
      cleanliness: 'clean',
      food_habits: 'non_vegetarian',
      cooking_frequency: 'Cook daily',
      work_location: 'hybrid',
      noise_tolerance: 'medium',
      personal_space: 'moderate',
      guest_preferences: 'Advance notice required',
      smoking: 'no',
      drinking: 'occasionally',
      pet_preference: 'Love pets',
    },
    interests: ['Fitness & Gym', 'Cycling', 'Coding & Tech', 'Trekking & Hiking'],
    alreadyLikedUser: false,
  },
  {
    id: 'user-6',
    name: 'Meera Sen',
    age: 24,
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=300',
    gender: 'Female',
    occupation: 'Content Strategist at CRED',
    college: 'Symbiosis Pune',
    city: 'Bengaluru',
    location: 'Indiranagar / Domlur',
    bio: 'Books, vinyl records, cinema screenings, and filter coffee. Searching for a mature, respectful flatmate in East Bengaluru.',
    lookingFor: 'friendship',
    budget: 17000,
    roomType: 'private',
    furnished: 'Furnished',
    moveInDate: 'Flexible',
    lifestyle: {
      sleep_time: '12:00 AM',
      cleanliness: 'clean',
      food_habits: 'eggetarian',
      cooking_frequency: 'Cook occasionally',
      work_location: 'office',
      noise_tolerance: 'low',
      personal_space: 'need_a_lot',
      guest_preferences: 'Weekends only with notice',
      smoking: 'no',
      drinking: 'occasionally',
      pet_preference: 'Love pets',
    },
    interests: ['Movies & Cinema', 'Music & Concerts', 'Reading & Books', 'Travelling'],
    alreadyLikedUser: false,
  },
];

export const DiscoveryPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { profile, lifestyle, interests, fetchProfile } = useProfileStore();

  useEffect(() => {
    if (user?.id) {
      fetchProfile(user.id);
    }
  }, [user, fetchProfile]);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [targetType, setTargetType] = useState<'all' | 'roommate' | 'friendship'>('all');
  const [selectedArea, setSelectedArea] = useState<string>('All');
  const [maxBudget, setMaxBudget] = useState<number>(30000);
  const [roomTypeFilter, setRoomTypeFilter] = useState<'all' | 'private' | 'shared'>('all');
  const [vegOnly, setVegOnly] = useState(false);
  const [nonSmokerOnly, setNonSmokerOnly] = useState(false);
  const [showFiltersDrawer, setShowFiltersDrawer] = useState(false);

  // View state: Grid vs Deck (Swipe Card Stack)
  const [viewMode, setViewMode] = useState<'grid' | 'deck'>('grid');
  const [deckIndex, setDeckIndex] = useState(0);

  // Interactions State
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [connectedIds, setConnectedIds] = useState<Record<string, boolean>>({});

  // Active detail modal
  const [inspectCandidate, setInspectCandidate] = useState<DiscoveryCandidate | null>(null);

  // Mutual Match Modal state
  const [mutualMatch, setMutualMatch] = useState<DiscoveryCandidate | null>(null);

  // Compute Candidates with real compatibility
  const candidateScores = useMemo(() => {
    const userContext = {
      profile,
      lifestyle,
      interests: interests.map((i) => i.interest_name),
    };

    return mockCandidates.map((cand) => {
      const compat = calculateCompatibility(userContext, {
        profile: {
          current_city: cand.city,
          preferred_accommodation_location: cand.location,
          monthly_rent_budget: cand.budget,
          preferred_room_type: cand.roomType,
        },
        lifestyle: cand.lifestyle,
        interests: cand.interests,
      });

      return {
        ...cand,
        compat,
      };
    });
  }, [profile, lifestyle, interests]);

  // Filter Candidates
  const filteredCandidates = useMemo(() => {
    return candidateScores.filter((c) => {
      // Query check
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesQuery =
          c.name.toLowerCase().includes(q) ||
          c.occupation.toLowerCase().includes(q) ||
          c.college.toLowerCase().includes(q) ||
          c.location.toLowerCase().includes(q);
        if (!matchesQuery) return false;
      }

      // Looking for check
      if (targetType !== 'all') {
        if (targetType === 'roommate' && c.lookingFor === 'friendship') return false;
        if (targetType === 'friendship' && c.lookingFor === 'roommate') return false;
      }

      // Area
      if (selectedArea !== 'All' && !c.location.toLowerCase().includes(selectedArea.toLowerCase())) {
        return false;
      }

      // Budget
      if (c.budget > maxBudget) return false;

      // Room type
      if (roomTypeFilter !== 'all' && c.roomType !== roomTypeFilter) return false;

      // Veg only
      if (vegOnly && c.lifestyle.food_habits !== 'vegetarian' && c.lifestyle.food_habits !== 'vegan') {
        return false;
      }

      // Non-smoker only
      if (nonSmokerOnly && c.lifestyle.smoking !== 'no') return false;

      return true;
    });
  }, [candidateScores, searchQuery, targetType, selectedArea, maxBudget, roomTypeFilter, vegOnly, nonSmokerOnly]);

  // Handle Like Action
  const handleLike = (candidate: DiscoveryCandidate) => {
    const isCurrentlyLiked = likedIds[candidate.id];

    if (!isCurrentlyLiked) {
      setLikedIds((prev) => ({ ...prev, [candidate.id]: true }));

      // Check if candidate already liked the user -> Mutual Match!
      if (candidate.alreadyLikedUser) {
        setMutualMatch(candidate);
      } else {
        toast.success(`Liked ${candidate.name}'s profile!`);
      }
    } else {
      setLikedIds((prev) => ({ ...prev, [candidate.id]: false }));
      toast.info(`Unliked ${candidate.name}.`);
    }
  };

  // Handle Connect Action
  const handleConnect = (candidate: DiscoveryCandidate) => {
    setConnectedIds((prev) => ({ ...prev, [candidate.id]: true }));
    toast.success(`Connection request sent to ${candidate.name}!`);
  };

  // Next candidate in Deck Mode
  const handleNextDeck = () => {
    if (deckIndex < filteredCandidates.length - 1) {
      setDeckIndex(deckIndex + 1);
    } else {
      setDeckIndex(0);
      toast.info('You have reviewed all available profiles!');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* 1. Header with Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-[rgba(245,239,226,0.45)] mb-1">
            Compatibility Engine
          </p>
          <h1 className="font-display font-normal text-3xl sm:text-4xl text-[#f5efe2] uppercase tracking-[-0.01em] leading-none">
            Discover Roommates &amp; Friends
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1.5">
            Verified profiles filtered by lifestyle habits, cleanliness, and budget alignment.
          </p>
        </div>

        {/* View Switcher: Grid vs Deck */}
        <div className="flex items-center gap-2 self-start md:self-center">
          <div className="flex items-center p-1 rounded-xl bg-dark-card border border-dark-border">
            <button
              onClick={() => setViewMode('grid')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'grid'
                  ? 'btn-gold-gradient text-dark-base shadow-sm'
                  : 'text-text-secondary hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Grid View</span>
            </button>
            <button
              onClick={() => setViewMode('deck')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'deck'
                  ? 'btn-gold-gradient text-dark-base shadow-sm'
                  : 'text-text-secondary hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Swipe Deck</span>
            </button>
          </div>

          <Button
            variant="secondary"
            size="sm"
            icon={<SlidersHorizontal className="w-3.5 h-3.5" />}
            onClick={() => setShowFiltersDrawer(!showFiltersDrawer)}
          >
            Filters
          </Button>
        </div>
      </div>

      {/* 2. Quick Filter Bar */}
      <Card variant="glass" padding="sm" className="space-y-3">
        <div className="flex flex-col md:flex-row items-center gap-3">
          {/* Search Input */}
          <div className="flex-1 w-full">
            <Input
              placeholder="Search by name, college, profession, or area..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              icon={<Search className="w-4 h-4" />}
            />
          </div>

          {/* Type Switcher Pills */}
          <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
            {[
              { id: 'all', label: 'All People' },
              { id: 'roommate', label: 'Roommates' },
              { id: 'friendship', label: 'Friends' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setTargetType(tab.id as any)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  targetType === tab.id
                    ? 'bg-gold-primary/20 text-gold-light border border-gold-primary/40'
                    : 'bg-dark-card border border-dark-border text-text-tertiary hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Expanded Filters Drawer */}
        {showFiltersDrawer && (
          <div className="pt-3 border-t border-dark-border/50 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-slide-down text-xs">
            {/* Area Filter */}
            <div className="space-y-1">
              <label className="text-text-tertiary font-medium">Area / Neighborhood</label>
              <select
                value={selectedArea}
                onChange={(e) => setSelectedArea(e.target.value)}
                className="w-full bg-dark-card border border-dark-border rounded-xl px-3 py-2 text-text-primary outline-none focus:border-gold-primary/50"
              >
                <option value="All">All Neighborhoods</option>
                <option value="HSR">HSR Layout</option>
                <option value="Koramangala">Koramangala</option>
                <option value="Indiranagar">Indiranagar</option>
                <option value="Jayanagar">Jayanagar</option>
                <option value="Bellandur">Bellandur / ORR</option>
              </select>
            </div>

            {/* Room Type */}
            <div className="space-y-1">
              <label className="text-text-tertiary font-medium">Room Preference</label>
              <select
                value={roomTypeFilter}
                onChange={(e) => setRoomTypeFilter(e.target.value as any)}
                className="w-full bg-dark-card border border-dark-border rounded-xl px-3 py-2 text-text-primary outline-none focus:border-gold-primary/50"
              >
                <option value="all">Any Room Type</option>
                <option value="private">Private Room Only</option>
                <option value="shared">Shared Room Only</option>
              </select>
            </div>

            {/* Max Budget */}
            <div className="space-y-1">
              <div className="flex justify-between text-text-tertiary">
                <span>Max Rent Budget</span>
                <span className="font-mono text-gold-primary font-bold">
                  ₹{maxBudget.toLocaleString('en-IN')}
                </span>
              </div>
              <input
                type="range"
                min={5000}
                max={40000}
                step={1000}
                value={maxBudget}
                onChange={(e) => setMaxBudget(Number(e.target.value))}
                className="w-full accent-gold-primary cursor-pointer"
              />
            </div>

            {/* Toggles */}
            <div className="flex items-center gap-3 pt-4">
              <label className="flex items-center gap-1.5 cursor-pointer text-text-secondary">
                <input
                  type="checkbox"
                  checked={nonSmokerOnly}
                  onChange={() => setNonSmokerOnly(!nonSmokerOnly)}
                  className="rounded accent-gold-primary"
                />
                <span>Non-Smoker</span>
              </label>

              <label className="flex items-center gap-1.5 cursor-pointer text-text-secondary">
                <input
                  type="checkbox"
                  checked={vegOnly}
                  onChange={() => setVegOnly(!vegOnly)}
                  className="rounded accent-gold-primary"
                />
                <span>Veg Only</span>
              </label>
            </div>
          </div>
        )}
      </Card>

      {/* 3. CONTENT AREA: GRID VIEW VS DECK SWIPE VIEW */}
      {viewMode === 'grid' ? (
        /* GRID VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCandidates.map((candidate) => {
            const isLiked = likedIds[candidate.id];
            const isConnected = connectedIds[candidate.id];

            return (
              <ScrollReveal key={candidate.id}>
                <Card
                  variant="default"
                  padding="none"
                  className="overflow-hidden border-[rgba(245,239,226,0.12)] hover:border-[rgba(245,239,226,0.28)] flex flex-col justify-between bg-[#090908] transition-colors"
                >
                  <div className="p-5 space-y-4">
                    {/* Top Bar: Compatibility Score & Heart */}
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-[rgba(245,239,226,0.06)] border border-[rgba(245,239,226,0.16)] text-[#f5efe2] text-[11px] font-medium">
                        {candidate.compat.score}% Compatibility
                      </span>

                      <button
                        type="button"
                        onClick={() => handleLike(candidate)}
                        className={`p-2 rounded-full border transition-colors cursor-pointer ${
                          isLiked
                            ? 'bg-[#f5efe2] text-[#151510] border-[#f5efe2]'
                            : 'bg-transparent border-[rgba(245,239,226,0.14)] text-text-tertiary hover:text-[#f5efe2]'
                        }`}
                        title={isLiked ? 'Unlike' : 'Like'}
                      >
                        <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    {/* Candidate Identity */}
                    <div className="flex items-center gap-3.5">
                      <Avatar
                        src={candidate.avatar}
                        name={candidate.name}
                        size="xl"
                        ring
                      />
                      <div className="space-y-0.5 min-w-0 flex-1">
                        <h3 className="font-bold font-heading text-base text-white truncate group-hover:text-gold-light transition-colors">
                          {candidate.name}, {candidate.age}
                        </h3>
                        <p className="text-xs text-text-secondary truncate flex items-center gap-1">
                          <Briefcase className="w-3 h-3 text-gold-primary/80 shrink-0" />
                          <span>{candidate.occupation}</span>
                        </p>
                        <p className="text-[11px] text-text-tertiary truncate flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-gold-primary shrink-0" />
                          <span>{candidate.location}</span>
                        </p>
                      </div>
                    </div>

                    {/* Short Bio */}
                    <p className="text-xs text-text-secondary line-clamp-2 italic">
                      "{candidate.bio}"
                    </p>

                    {/* Budget & Room Type Pill */}
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-dark-card/80 border border-dark-border/60 text-xs">
                      <div>
                        <span className="text-text-tertiary text-[10px] block">Rent Budget</span>
                        <span className="font-bold text-gold-primary font-mono">
                          ₹{candidate.budget.toLocaleString('en-IN')}/mo
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-text-tertiary text-[10px] block">Looking For</span>
                        <span className="font-medium text-text-secondary capitalize">
                          {candidate.roomType} Room
                        </span>
                      </div>
                    </div>

                    {/* Compatibility Highlights */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] uppercase font-semibold tracking-wider text-text-tertiary block">
                        Compatibility Highlights:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {candidate.compat.highlights.map((h, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded-md text-[11px] bg-dark-elevated text-text-secondary border border-dark-border/50"
                          >
                            ✓ {h}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Card Bottom Actions */}
                  <div className="p-4 bg-dark-card/60 border-t border-dark-border/60 flex items-center gap-2">
                    <Button
                      variant={isConnected ? 'secondary' : 'primary'}
                      size="sm"
                      fullWidth
                      icon={isConnected ? <Check className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
                      onClick={() => handleConnect(candidate)}
                      disabled={isConnected}
                    >
                      {isConnected ? 'Requested' : 'Connect'}
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setInspectCandidate(candidate)}
                      icon={<Eye className="w-3.5 h-3.5" />}
                    >
                      Profile
                    </Button>
                  </div>
                </Card>
              </ScrollReveal>
            );
          })}
        </div>
      ) : (
        /* DECK SWIPE VIEW */
        <div className="max-w-md mx-auto py-4">
          {filteredCandidates.length > 0 && filteredCandidates[deckIndex] ? (
            (() => {
              const candidate = filteredCandidates[deckIndex];

              return (
                <div className="space-y-4">
                  <div className="text-center text-xs text-text-tertiary">
                    Profile {deckIndex + 1} of {filteredCandidates.length}
                  </div>

                  <Card
                    variant="glass"
                    padding="none"
                    className="border-gold-primary/30 shadow-[0_20px_60px_rgba(0,0,0,0.7)] overflow-hidden"
                  >
                    {/* Big Image Header */}
                    <div className="relative h-72 w-full overflow-hidden">
                      <img
                        src={candidate.avatar}
                        alt={candidate.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-dark-card via-transparent to-transparent" />

                      <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                        <span className="px-3 py-1 rounded-full bg-dark-base/80 backdrop-blur-md border border-gold-primary/40 text-gold-light text-xs font-bold font-mono">
                          {candidate.compat.score}% Compatibility
                        </span>

                        <span className="px-3 py-1 rounded-full bg-dark-base/80 backdrop-blur-md border border-dark-border text-xs text-text-secondary">
                          {candidate.roomType === 'private' ? 'Private Room' : 'Shared Room'}
                        </span>
                      </div>

                      <div className="absolute bottom-4 left-4 right-4 space-y-1">
                        <h2 className="text-2xl font-bold font-heading text-white">
                          {candidate.name}, {candidate.age}
                        </h2>
                        <p className="text-xs text-text-secondary flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-gold-primary" />
                          {candidate.location}
                        </p>
                      </div>
                    </div>

                    {/* Body Details */}
                    <div className="p-6 space-y-4">
                      <p className="text-xs text-text-secondary leading-relaxed italic">
                        "{candidate.bio}"
                      </p>

                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="p-2.5 rounded-xl bg-dark-elevated border border-dark-border/60">
                          <span className="text-[10px] text-text-tertiary block">Rent Budget</span>
                          <span className="font-bold text-gold-primary font-mono">
                            ₹{candidate.budget.toLocaleString('en-IN')}/mo
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-dark-elevated border border-dark-border/60">
                          <span className="text-[10px] text-text-tertiary block">Cleanliness</span>
                          <span className="font-semibold text-text-secondary capitalize">
                            {candidate.lifestyle.cleanliness}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-[10px] uppercase font-semibold text-text-tertiary">
                          Matched Highlights:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {candidate.compat.highlights.map((h, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 rounded-md text-[11px] bg-dark-elevated text-text-secondary"
                            >
                              ✓ {h}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Deck Action Buttons */}
                    <div className="p-4 bg-dark-card/90 border-t border-dark-border flex items-center justify-between gap-4">
                      <button
                        type="button"
                        onClick={handleNextDeck}
                        className="flex-1 py-3 rounded-xl bg-dark-elevated border border-dark-border text-text-secondary hover:text-white font-semibold text-xs flex items-center justify-center gap-2 transition-all active:scale-95"
                      >
                        <X className="w-4 h-4 text-text-muted" />
                        Pass
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          handleLike(candidate);
                          handleNextDeck();
                        }}
                        className="flex-1 py-3 rounded-full btn-gold-gradient text-[#151510] font-medium text-xs flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
                      >
                        <Heart className="w-4 h-4 fill-current" />
                        Like Profile
                      </button>
                    </div>
                  </Card>
                </div>
              );
            })()
          ) : (
            <div className="text-center py-16 text-text-tertiary">
              No candidates matching current filter criteria.
            </div>
          )}
        </div>
      )}

      {/* 4. CANDIDATE PROFILE INSPECT MODAL */}
      {inspectCandidate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-base/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-dark-card border border-gold-primary/30 rounded-3xl shadow-2xl p-6 space-y-6">
            {/* Close Button */}
            <button
              onClick={() => setInspectCandidate(null)}
              className="absolute top-5 right-5 p-2 rounded-full bg-dark-elevated text-text-tertiary hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header */}
            <div className="flex items-center gap-4">
              <Avatar
                src={inspectCandidate.avatar}
                name={inspectCandidate.name}
                size="2xl"
                ring
              />
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold font-heading text-white">
                    {inspectCandidate.name}, {inspectCandidate.age}
                  </h2>
                  <Badge variant="gold" size="sm">
                    {inspectCandidate.compat?.score ?? 85}% Compatibility
                  </Badge>
                </div>
                <p className="text-xs text-text-secondary flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-gold-primary" />
                  {inspectCandidate.occupation}
                </p>
                <p className="text-xs text-text-tertiary flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-gold-primary" />
                  {inspectCandidate.college}
                </p>
              </div>
            </div>

            {/* Bio */}
            <div className="p-4 rounded-xl bg-dark-elevated border border-dark-border text-xs text-text-secondary leading-relaxed">
              "{inspectCandidate.bio}"
            </div>

            {/* Accommodation Details */}
            <div className="space-y-2">
              <h4 className="text-xs uppercase font-bold text-gold-primary tracking-wider">
                Accommodation Details
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-dark-card border border-dark-border">
                  <span className="text-[10px] text-text-tertiary block">Rent Budget</span>
                  <span className="font-bold text-gold-light font-mono">
                    ₹{inspectCandidate.budget.toLocaleString('en-IN')}/mo
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-dark-card border border-dark-border">
                  <span className="text-[10px] text-text-tertiary block">Room Type</span>
                  <span className="font-semibold text-text-primary capitalize">
                    {inspectCandidate.roomType} Room
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-dark-card border border-dark-border">
                  <span className="text-[10px] text-text-tertiary block">Move-in Date</span>
                  <span className="font-semibold text-text-primary">
                    {inspectCandidate.moveInDate}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-dark-card border border-dark-border">
                  <span className="text-[10px] text-text-tertiary block">Location</span>
                  <span className="font-semibold text-text-primary">
                    {inspectCandidate.location}
                  </span>
                </div>
              </div>
            </div>

            {/* Lifestyle Breakdown */}
            <div className="space-y-2">
              <h4 className="text-xs uppercase font-bold text-gold-primary tracking-wider">
                Daily Routine & Habits
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="p-2.5 rounded-xl bg-dark-card border border-dark-border">
                  <span className="text-[10px] text-text-tertiary block">Sleep Time</span>
                  <span className="font-semibold text-text-primary">
                    {inspectCandidate.lifestyle.sleep_time}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-dark-card border border-dark-border">
                  <span className="text-[10px] text-text-tertiary block">Cleanliness</span>
                  <span className="font-semibold text-text-primary capitalize">
                    {inspectCandidate.lifestyle.cleanliness.replace('_', ' ')}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-dark-card border border-dark-border">
                  <span className="text-[10px] text-text-tertiary block">Food Habit</span>
                  <span className="font-semibold text-text-primary capitalize">
                    {inspectCandidate.lifestyle.food_habits.replace('_', ' ')}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-dark-card border border-dark-border">
                  <span className="text-[10px] text-text-tertiary block">Smoking</span>
                  <span className="font-semibold text-text-primary">
                    {inspectCandidate.lifestyle.smoking === 'no' ? 'Non-Smoker' : 'Smoker'}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-dark-card border border-dark-border">
                  <span className="text-[10px] text-text-tertiary block">Work Location</span>
                  <span className="font-semibold text-text-primary uppercase">
                    {inspectCandidate.lifestyle.work_location}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-dark-card border border-dark-border">
                  <span className="text-[10px] text-text-tertiary block">Guests Policy</span>
                  <span className="font-semibold text-text-primary">
                    {inspectCandidate.lifestyle.guest_preferences}
                  </span>
                </div>
              </div>
            </div>

            {/* Interests Chips */}
            <div className="space-y-2">
              <h4 className="text-xs uppercase font-bold text-gold-primary tracking-wider">
                Interests & Activities
              </h4>
              <div className="flex flex-wrap gap-2">
                {inspectCandidate.interests.map((interest, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 rounded-full text-xs bg-gold-primary/10 border border-gold-primary/30 text-gold-light"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center gap-3 pt-4 border-t border-dark-border">
              <Button
                variant="primary"
                size="md"
                fullWidth
                icon={<UserPlus className="w-4 h-4" />}
                onClick={() => {
                  handleConnect(inspectCandidate);
                  setInspectCandidate(null);
                }}
              >
                Send Connection Request
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 5. MUTUAL MATCH CELEBRATION MODAL */}
      {mutualMatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl animate-scale-in">
          <div className="relative w-full max-w-md bg-[#0b0b09] border border-[rgba(245,239,226,0.24)] rounded-2xl p-8 text-center space-y-6 shadow-2xl">
            <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-[#f5efe2] text-[#151510] font-medium text-[11px] tracking-[0.14em] uppercase">
              Mutual Match
            </div>

            {/* Double Avatars Linked with Heart */}
            <div className="flex items-center justify-center gap-4 py-2">
              <Avatar
                name={profile?.full_name || 'You'}
                src={profile?.avatar_url}
                size="xl"
                ring
              />
              <div className="w-10 h-10 rounded-full bg-[#f5efe2] flex items-center justify-center text-[#151510]">
                <Heart className="w-4 h-4 fill-current" />
              </div>
              <Avatar
                name={mutualMatch.name}
                src={mutualMatch.avatar}
                size="xl"
                ring
              />
            </div>

            <div className="space-y-1">
              <h3 className="text-2xl font-bold font-heading text-white">
                You and {mutualMatch.name} liked each other!
              </h3>
              <p className="text-xs text-text-secondary max-w-xs mx-auto">
                You share a <strong className="text-gold-light font-bold">{mutualMatch.compat?.score ?? 90}% compatibility score</strong> with aligned rent and daily habits.
              </p>
            </div>

            {/* Actions */}
            <div className="space-y-2 pt-2">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                icon={<MessageCircle className="w-4 h-4" />}
                onClick={() => {
                  setMutualMatch(null);
                  navigate('/messages');
                }}
                glow
              >
                Send a Message
              </Button>

              <Button
                variant="ghost"
                size="sm"
                fullWidth
                onClick={() => setMutualMatch(null)}
              >
                Keep Exploring
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DiscoveryPage;
