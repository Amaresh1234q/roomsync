import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import type {
  Profile,
  LifestyleHabits,
  FinancialPreferences,
  UserInterest,
  PersonalitySocial,
} from '@/types';

interface ProfileState {
  profile: Profile | null;
  lifestyle: LifestyleHabits | null;
  financial: FinancialPreferences | null;
  interests: UserInterest[];
  personality: PersonalitySocial | null;
  loading: boolean;
  saving: boolean;
  error: string | null;

  fetchProfile: (userId: string) => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<{ error: Error | null }>;
  updateLifestyle: (updates: Partial<LifestyleHabits>) => Promise<{ error: Error | null }>;
  updateFinancial: (updates: Partial<FinancialPreferences>) => Promise<{ error: Error | null }>;
  updatePersonality: (updates: Partial<PersonalitySocial>) => Promise<{ error: Error | null }>;
  setInterests: (interests: string[]) => Promise<{ error: Error | null }>;
  uploadAvatar: (userId: string, file: File) => Promise<{ url: string | null; error: Error | null }>;
  completeOnboarding: () => Promise<void>;
}

export const useProfileStore = create<ProfileState>((set, get) => ({
  profile: null,
  lifestyle: null,
  financial: null,
  interests: [],
  personality: null,
  loading: false,
  saving: false,
  error: null,

  fetchProfile: async (userId: string) => {
    set({ loading: true, error: null });
    try {
      // 1. Fetch Profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      // 2. Fetch Lifestyle
      const { data: lifestyleData } = await supabase
        .from('lifestyle_habits')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      // 3. Fetch Financial
      const { data: financialData } = await supabase
        .from('financial_preferences')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      // 4. Fetch Interests
      const { data: interestsData } = await supabase
        .from('user_interests')
        .select('*')
        .eq('user_id', userId);

      // 5. Fetch Personality
      const { data: personalityData } = await supabase
        .from('personality_social')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      set({
        profile: profileData || {
          id: userId,
          full_name: 'RoomSync Member',
          age: null,
          gender: null,
          bio: null,
          avatar_url: null,
          college: null,
          course_or_occupation: null,
          current_city: null,
          preferred_location: null,
          looking_for: 'both',
          preferred_accommodation_location: null,
          monthly_rent_budget: null,
          preferred_room_type: 'private',
          furnished_preference: 'furnished',
          max_commute_distance: null,
          move_in_date: null,
          profile_completion_percentage: 0,
          privacy_settings: {
            show_budget: false,
            show_habits: false,
            show_financial: false,
            show_age: true,
            show_phone: false,
          },
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        lifestyle: lifestyleData || null,
        financial: financialData || null,
        interests: interestsData || [],
        personality: personalityData || null,
        loading: false,
      });
    } catch (err: unknown) {
      set({ error: (err as Error).message, loading: false });
    }
  },

  updateProfile: async (updates) => {
    const { profile } = get();
    if (!profile) return { error: new Error('No profile loaded') };

    set({ saving: true });
    try {
      const merged = { ...profile, ...updates, updated_at: new Date().toISOString() };
      set({ profile: merged });

      const { error } = await supabase
        .from('profiles')
        .upsert(merged);

      set({ saving: false });
      return { error: error || null };
    } catch (err: unknown) {
      set({ saving: false });
      return { error: err as Error };
    }
  },

  updateLifestyle: async (updates) => {
    const { profile, lifestyle } = get();
    if (!profile) return { error: new Error('No profile loaded') };

    set({ saving: true });
    try {
      const merged = {
        ...(lifestyle || {}),
        ...updates,
        user_id: profile.id,
        updated_at: new Date().toISOString(),
      };
      set({ lifestyle: merged as LifestyleHabits });

      const { error } = await supabase
        .from('lifestyle_habits')
        .upsert(merged);

      set({ saving: false });
      return { error: error || null };
    } catch (err: unknown) {
      set({ saving: false });
      return { error: err as Error };
    }
  },

  updateFinancial: async (updates) => {
    const { profile, financial } = get();
    if (!profile) return { error: new Error('No profile loaded') };

    set({ saving: true });
    try {
      const merged = {
        ...(financial || {}),
        ...updates,
        user_id: profile.id,
        updated_at: new Date().toISOString(),
      };
      set({ financial: merged as FinancialPreferences });

      const { error } = await supabase
        .from('financial_preferences')
        .upsert(merged);

      set({ saving: false });
      return { error: error || null };
    } catch (err: unknown) {
      set({ saving: false });
      return { error: err as Error };
    }
  },

  updatePersonality: async (updates) => {
    const { profile, personality } = get();
    if (!profile) return { error: new Error('No profile loaded') };

    set({ saving: true });
    try {
      const merged = {
        ...(personality || {}),
        ...updates,
        user_id: profile.id,
        updated_at: new Date().toISOString(),
      };
      set({ personality: merged as PersonalitySocial });

      const { error } = await supabase
        .from('personality_social')
        .upsert(merged);

      set({ saving: false });
      return { error: error || null };
    } catch (err: unknown) {
      set({ saving: false });
      return { error: err as Error };
    }
  },

  setInterests: async (interestNames: string[]) => {
    const { profile } = get();
    if (!profile) return { error: new Error('No profile loaded') };

    set({ saving: true });
    try {
      // Optimistic update
      const newInterests: UserInterest[] = interestNames.map((name) => ({
        id: Math.random().toString(),
        user_id: profile.id,
        interest_name: name,
        is_custom: false,
      }));
      set({ interests: newInterests });

      // Clean existing and insert fresh
      await supabase.from('user_interests').delete().eq('user_id', profile.id);

      if (interestNames.length > 0) {
        await supabase.from('user_interests').insert(
          interestNames.map((name) => ({
            user_id: profile.id,
            interest_name: name,
            is_custom: false,
          }))
        );
      }

      set({ saving: false });
      return { error: null };
    } catch (err: unknown) {
      set({ saving: false });
      return { error: err as Error };
    }
  },

  uploadAvatar: async (userId: string, file: File) => {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${userId}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file, { upsert: true });

      if (uploadError) {
        return { url: null, error: uploadError };
      }

      const { data } = supabase.storage.from('avatars').getPublicUrl(fileName);
      const url = data.publicUrl;

      // Update in profile
      await get().updateProfile({ avatar_url: url });

      return { url, error: null };
    } catch (err: unknown) {
      return { url: null, error: err as Error };
    }
  },

  completeOnboarding: async () => {
    const { profile } = get();
    if (!profile) return;
    await get().updateProfile({ profile_completion_percentage: 100 });
  },
}));
