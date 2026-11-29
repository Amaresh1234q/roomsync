-- ==============================================================================
-- ROOMSYNC MASTER DATABASE SCHEMA
-- PostgreSQL / Supabase
-- ==============================================================================

-- 1. Enable pgcrypto / uuid extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  age INT,
  gender TEXT,
  bio TEXT,
  avatar_url TEXT,
  college TEXT,
  course_or_occupation TEXT,
  current_city TEXT,
  preferred_location TEXT,
  looking_for TEXT CHECK (looking_for IN ('roommate', 'friendship', 'both')),
  preferred_accommodation_location TEXT,
  monthly_rent_budget NUMERIC,
  preferred_room_type TEXT CHECK (preferred_room_type IN ('private', 'shared')),
  furnished_preference TEXT CHECK (furnished_preference IN ('furnished', 'unfurnished', 'any')),
  max_commute_distance NUMERIC,
  move_in_date DATE,
  profile_completion_percentage INT DEFAULT 0,
  privacy_settings JSONB DEFAULT '{"show_budget": false, "show_habits": false, "show_financial": false, "show_age": true, "show_phone": false}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. LIFESTYLE HABITS TABLE
CREATE TABLE IF NOT EXISTS public.lifestyle_habits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE UNIQUE,
  sleep_time TEXT,
  wake_time TEXT,
  daily_routine TEXT,
  cleanliness TEXT CHECK (cleanliness IN ('very_clean', 'clean', 'moderate', 'relaxed')),
  cleaning_frequency TEXT,
  food_habits TEXT CHECK (food_habits IN ('vegetarian', 'non_vegetarian', 'vegan', 'eggetarian')),
  cooking_frequency TEXT,
  work_schedule TEXT,
  work_location TEXT CHECK (work_location IN ('wfh', 'office', 'college', 'hybrid')),
  noise_tolerance TEXT CHECK (noise_tolerance IN ('low', 'medium', 'high')),
  music_preferences TEXT,
  personal_space TEXT CHECK (personal_space IN ('need_a_lot', 'moderate', 'very_social')),
  guest_preferences TEXT,
  smoking TEXT CHECK (smoking IN ('yes', 'no')),
  drinking TEXT CHECK (drinking IN ('yes', 'no', 'occasionally')),
  pet_preference TEXT,
  fitness_habits TEXT,
  party_preferences TEXT,
  ac_usage TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. FINANCIAL PREFERENCES TABLE
CREATE TABLE IF NOT EXISTS public.financial_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE UNIQUE,
  rent_budget NUMERIC,
  electricity_sharing TEXT,
  internet_sharing TEXT,
  grocery_sharing TEXT,
  other_expenses_sharing TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. USER INTERESTS TABLE
CREATE TABLE IF NOT EXISTS public.user_interests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  interest_name TEXT NOT NULL,
  is_custom BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, interest_name)
);

-- 6. PERSONALITY & SOCIAL TABLE
CREATE TABLE IF NOT EXISTS public.personality_social (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE UNIQUE,
  personality_type TEXT CHECK (personality_type IN ('introvert', 'extrovert', 'ambivert')),
  communication_style TEXT,
  social_interaction_pref TEXT,
  weekend_preferences TEXT,
  preferred_activities TEXT,
  personal_boundaries TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. CONNECTIONS TABLE
CREATE TABLE IF NOT EXISTS public.connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  connection_type TEXT NOT NULL CHECK (connection_type IN ('roommate', 'friend')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  compatibility_score INT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(sender_id, receiver_id, connection_type)
);

-- 8. LIKES TABLE
CREATE TABLE IF NOT EXISTS public.likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  liker_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  liked_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(liker_id, liked_id)
);

-- 9. CONVERSATIONS TABLE
CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL DEFAULT 'direct' CHECK (type IN ('direct', 'group')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. CONVERSATION PARTICIPANTS TABLE
CREATE TABLE IF NOT EXISTS public.conversation_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  last_read_at TIMESTAMPTZ,
  UNIQUE(conversation_id, user_id)
);

-- 11. MESSAGES TABLE
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  message_type TEXT NOT NULL DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'system')),
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. ACTIVITIES TABLE
CREATE TABLE IF NOT EXISTS public.activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  activity_date DATE NOT NULL,
  activity_time TEXT,
  location TEXT,
  max_participants INT,
  cover_image_url TEXT,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'ongoing', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. ACTIVITY PARTICIPANTS TABLE
CREATE TABLE IF NOT EXISTS public.activity_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  activity_id UUID NOT NULL REFERENCES public.activities(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'joined' CHECK (status IN ('joined', 'invited', 'declined')),
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(activity_id, user_id)
);

-- 14. COMMUNITIES TABLE
CREATE TABLE IF NOT EXISTS public.communities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  cover_image_url TEXT,
  creator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL DEFAULT 'public' CHECK (type IN ('public', 'private')),
  category TEXT,
  member_count INT DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 15. COMMUNITY MEMBERS TABLE
CREATE TABLE IF NOT EXISTS public.community_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id UUID NOT NULL REFERENCES public.communities(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'moderator', 'member')),
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(community_id, user_id)
);

-- 16. COMMUNITY MESSAGES TABLE
CREATE TABLE IF NOT EXISTS public.community_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id UUID NOT NULL REFERENCES public.communities(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  message_type TEXT NOT NULL DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'system')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 17. NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('like', 'match', 'connection_request', 'connection_accepted', 'message', 'activity_invite', 'community_invite', 'activity_reminder', 'system')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  reference_id UUID,
  reference_type TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lifestyle_habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.personality_social ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.communities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Profiles: Authenticated users can read profiles; owners can update their own
CREATE POLICY "Public profiles are viewable by authenticated users"
  ON public.profiles FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);

-- Lifestyle Habits: Owner full control; authenticated users can select
CREATE POLICY "Users can view lifestyle habits"
  ON public.lifestyle_habits FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can insert their own habits"
  ON public.lifestyle_habits FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own habits"
  ON public.lifestyle_habits FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- Financial Preferences: Owner full control; authenticated users can select
CREATE POLICY "Users can view financial preferences"
  ON public.financial_preferences FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can insert their own financial preferences"
  ON public.financial_preferences FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own financial preferences"
  ON public.financial_preferences FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- User Interests: Authenticated read; owner write
CREATE POLICY "Interests viewable by authenticated"
  ON public.user_interests FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can manage own interests"
  ON public.user_interests FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Personality: Authenticated read; owner write
CREATE POLICY "Personality viewable by authenticated"
  ON public.personality_social FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can manage own personality"
  ON public.personality_social FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Connections: View if sender or receiver; create if sender
CREATE POLICY "Users can view their connections"
  ON public.connections FOR SELECT TO authenticated
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "Users can create connection requests"
  ON public.connections FOR INSERT TO authenticated WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Users can update their connection status"
  ON public.connections FOR UPDATE TO authenticated
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

-- Likes: Users can manage their own likes
CREATE POLICY "Users can view their likes"
  ON public.likes FOR SELECT TO authenticated
  USING (auth.uid() = liker_id OR auth.uid() = liked_id);

CREATE POLICY "Users can like others"
  ON public.likes FOR INSERT TO authenticated WITH CHECK (auth.uid() = liker_id);

-- Conversations & Messages
CREATE POLICY "Users can view conversations they participate in"
  ON public.conversations FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.conversation_participants WHERE conversation_id = conversations.id AND user_id = auth.uid()));

CREATE POLICY "Users can view conversation participants"
  ON public.conversation_participants FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can join conversations"
  ON public.conversation_participants FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view messages in their conversations"
  ON public.messages FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.conversation_participants WHERE conversation_id = messages.conversation_id AND user_id = auth.uid()));

CREATE POLICY "Users can send messages to their conversations"
  ON public.messages FOR INSERT TO authenticated
  USING (auth.uid() = sender_id AND EXISTS (SELECT 1 FROM public.conversation_participants WHERE conversation_id = messages.conversation_id AND user_id = auth.uid()));

-- Activities
CREATE POLICY "Activities viewable by authenticated users"
  ON public.activities FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can create activities"
  ON public.activities FOR INSERT TO authenticated WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Creators can update their activities"
  ON public.activities FOR UPDATE TO authenticated USING (auth.uid() = creator_id);

CREATE POLICY "Activity participants viewable by authenticated users"
  ON public.activity_participants FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can join activities"
  ON public.activity_participants FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave or update their activity status"
  ON public.activity_participants FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- Communities
CREATE POLICY "Communities viewable by authenticated users"
  ON public.communities FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can create communities"
  ON public.communities FOR INSERT TO authenticated WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Admins can update their communities"
  ON public.communities FOR UPDATE TO authenticated
  USING (
    auth.uid() = creator_id OR
    EXISTS (SELECT 1 FROM public.community_members WHERE community_id = communities.id AND user_id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Creators can delete their communities"
  ON public.communities FOR DELETE TO authenticated USING (auth.uid() = creator_id);

CREATE POLICY "Community members viewable by authenticated users"
  ON public.community_members FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can join communities"
  ON public.community_members FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can update member roles"
  ON public.community_members FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.community_members cm WHERE cm.community_id = community_members.community_id AND cm.user_id = auth.uid() AND cm.role = 'admin'));

CREATE POLICY "Users can leave or moderators can remove members"
  ON public.community_members FOR DELETE TO authenticated
  USING (
    auth.uid() = user_id OR
    EXISTS (SELECT 1 FROM public.community_members cm WHERE cm.community_id = community_members.community_id AND cm.user_id = auth.uid() AND cm.role IN ('admin', 'moderator'))
  );

CREATE POLICY "Community messages viewable by community members"
  ON public.community_messages FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.community_members WHERE community_id = community_messages.community_id AND user_id = auth.uid()));

CREATE POLICY "Community members can send messages"
  ON public.community_messages FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = sender_id AND EXISTS (SELECT 1 FROM public.community_members WHERE community_id = community_messages.community_id AND user_id = auth.uid()));

CREATE POLICY "Senders or moderators can delete community messages"
  ON public.community_messages FOR DELETE TO authenticated
  USING (
    auth.uid() = sender_id OR
    EXISTS (SELECT 1 FROM public.community_members cm WHERE cm.community_id = community_messages.community_id AND cm.user_id = auth.uid() AND cm.role IN ('admin', 'moderator'))
  );

-- Notifications
CREATE POLICY "Users can view their notifications"
  ON public.notifications FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can insert notifications"
  ON public.notifications FOR INSERT TO authenticated WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update their notifications (mark as read)"
  ON public.notifications FOR UPDATE TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their notifications"
  ON public.notifications FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ==============================================================================
-- AUTOMATIC PROFILE CREATION TRIGGER
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', NULL)
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ==============================================================================
-- STORAGE BUCKET CONFIGURATION
-- ==============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('covers', 'covers', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Avatar public select"
  ON storage.objects FOR SELECT USING (bucket_id = 'avatars');

CREATE POLICY "Avatar user upload"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Cover public select"
  ON storage.objects FOR SELECT USING (bucket_id = 'covers');

CREATE POLICY "Cover user upload"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'covers' AND auth.uid() IS NOT NULL);
