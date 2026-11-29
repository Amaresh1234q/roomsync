// TypeScript types for the RoomSync application

// ---- User & Profile Types ----
export interface Profile {
  id: string;
  full_name: string;
  age: number | null;
  gender: string | null;
  bio: string | null;
  avatar_url: string | null;
  college: string | null;
  course_or_occupation: string | null;
  current_city: string | null;
  preferred_location: string | null;
  looking_for: 'roommate' | 'friendship' | 'both' | null;
  preferred_accommodation_location: string | null;
  monthly_rent_budget: number | null;
  preferred_room_type: 'private' | 'shared' | null;
  furnished_preference: 'furnished' | 'unfurnished' | 'any' | null;
  max_commute_distance: number | null;
  move_in_date: string | null;
  profile_completion_percentage: number;
  privacy_settings: PrivacySettings;
  created_at: string;
  updated_at: string;
}

export interface PrivacySettings {
  show_budget: boolean;
  show_habits: boolean;
  show_financial: boolean;
  show_age: boolean;
  show_phone: boolean;
}

export interface LifestyleHabits {
  id: string;
  user_id: string;
  sleep_time: string | null;
  wake_time: string | null;
  daily_routine: string | null;
  cleanliness: 'very_clean' | 'clean' | 'moderate' | 'relaxed' | null;
  cleaning_frequency: string | null;
  food_habits: 'vegetarian' | 'non_vegetarian' | 'vegan' | 'eggetarian' | null;
  cooking_frequency: string | null;
  work_schedule: string | null;
  work_location: 'wfh' | 'office' | 'college' | 'hybrid' | null;
  noise_tolerance: 'low' | 'medium' | 'high' | null;
  music_preferences: string | null;
  personal_space: 'need_a_lot' | 'moderate' | 'very_social' | null;
  guest_preferences: string | null;
  smoking: 'yes' | 'no' | null;
  drinking: 'yes' | 'no' | 'occasionally' | null;
  pet_preference: string | null;
  fitness_habits: string | null;
  party_preferences: string | null;
  ac_usage: string | null;
}

export interface FinancialPreferences {
  id: string;
  user_id: string;
  rent_budget: number | null;
  electricity_sharing: string | null;
  internet_sharing: string | null;
  grocery_sharing: string | null;
  other_expenses_sharing: string | null;
}

export interface UserInterest {
  id: string;
  user_id: string;
  interest_name: string;
  is_custom: boolean;
}

export interface PersonalitySocial {
  id: string;
  user_id: string;
  personality_type: 'introvert' | 'extrovert' | 'ambivert' | null;
  communication_style: string | null;
  social_interaction_pref: string | null;
  weekend_preferences: string | null;
  preferred_activities: string | null;
  personal_boundaries: string | null;
}

// ---- Connection Types ----
export interface Connection {
  id: string;
  sender_id: string;
  receiver_id: string;
  connection_type: 'roommate' | 'friend';
  status: 'pending' | 'accepted' | 'rejected';
  compatibility_score: number | null;
  created_at: string;
  updated_at: string;
  sender?: Profile;
  receiver?: Profile;
}

export interface Like {
  id: string;
  liker_id: string;
  liked_id: string;
  created_at: string;
}

// ---- Messaging Types ----
export interface Conversation {
  id: string;
  type: 'direct' | 'group';
  created_at: string;
  updated_at: string;
  participants?: ConversationParticipant[];
  last_message?: Message;
}

export interface ConversationParticipant {
  id: string;
  conversation_id: string;
  user_id: string;
  joined_at: string;
  last_read_at: string | null;
  profile?: Profile;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  message_type: 'text' | 'image' | 'system';
  read_at: string | null;
  created_at: string;
  sender?: Profile;
}

// ---- Activity Types ----
export interface Activity {
  id: string;
  creator_id: string;
  title: string;
  description: string | null;
  category: string;
  activity_date: string;
  activity_time: string | null;
  location: string | null;
  max_participants: number | null;
  cover_image_url: string | null;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  created_at: string;
  updated_at: string;
  creator?: Profile;
  participants?: ActivityParticipant[];
  participant_count?: number;
}

export interface ActivityParticipant {
  id: string;
  activity_id: string;
  user_id: string;
  status: 'joined' | 'invited' | 'declined';
  joined_at: string;
  profile?: Profile;
}

// ---- Community Types ----
export interface Community {
  id: string;
  name: string;
  description: string | null;
  cover_image_url: string | null;
  creator_id: string;
  type: 'public' | 'private';
  category: string | null;
  member_count: number;
  created_at: string;
  updated_at: string;
  creator?: Profile;
}

export interface CommunityMember {
  id: string;
  community_id: string;
  user_id: string;
  role: 'admin' | 'moderator' | 'member';
  joined_at: string;
  profile?: Profile;
}

export interface CommunityMessage {
  id: string;
  community_id: string;
  sender_id: string;
  content: string;
  message_type: 'text' | 'image' | 'system';
  created_at: string;
  sender?: Profile;
}

// ---- Notification Types ----
export interface Notification {
  id: string;
  user_id: string;
  type: 'like' | 'match' | 'connection_request' | 'connection_accepted' | 'message' | 'activity_invite' | 'community_invite' | 'activity_reminder' | 'system';
  title: string;
  message: string;
  reference_id: string | null;
  reference_type: string | null;
  is_read: boolean;
  created_at: string;
}

// ---- UI Types ----
export interface NavItem {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export interface Tab {
  label: string;
  value: string;
  count?: number;
}
