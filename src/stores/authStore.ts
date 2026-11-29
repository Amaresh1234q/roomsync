import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import type { Session, User } from '@supabase/supabase-js';

interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
  initialized: boolean;
  setUser: (user: User | null) => void;
  setSession: (session: Session | null) => void;
  setLoading: (loading: boolean) => void;
  initialize: () => Promise<void>;
  signInWithPassword: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUpWithPassword: (email: string, password: string, fullName: string) => Promise<{ error: Error | null; needsEmailConfirmation?: boolean }>;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  session: null,
  loading: true,
  initialized: false,

  setUser: (user) => set({ user }),
  setSession: (session) => set({ session, user: session?.user ?? null }),
  setLoading: (loading) => set({ loading }),

  initialize: async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      set({ session, user: session?.user ?? null, loading: false, initialized: true });

      // Listen for auth state changes
      supabase.auth.onAuthStateChange((_event, session) => {
        set({ session, user: session?.user ?? null, loading: false, initialized: true });
      });
    } catch {
      set({ loading: false, initialized: true });
    }
  },

  signInWithPassword: async (email, password) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) {
        return { error };
      }

      set({ session: data.session, user: data.user });
      return { error: null };
    } catch (err: unknown) {
      return { error: err as Error };
    }
  },

  signUpWithPassword: async (email, password, fullName) => {
    try {
      const cleanEmail = email.trim().toLowerCase();
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            full_name: fullName.trim(),
          },
        },
      });

      if (error) {
        // Map Supabase error codes to clear, user-friendly messages
        if (error.message?.toLowerCase().includes('rate limit') || (error as { status?: number }).status === 429) {
          return {
            error: new Error('Verification email rate limit exceeded. Please wait a short while before trying again.'),
            needsEmailConfirmation: false,
          };
        }
        if (error.message?.toLowerCase().includes('invalid')) {
          return {
            error: new Error('Please enter a valid and deliverable email address.'),
            needsEmailConfirmation: false,
          };
        }
        return { error, needsEmailConfirmation: false };
      }

      // Supabase returns an empty identities array when email confirmations are required
      // and a user with that email is already registered (to prevent user enumeration)
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        return {
          error: new Error('An account with this email address already exists. Please sign in instead.'),
          needsEmailConfirmation: false,
        };
      }

      // Check if session exists immediately or if email confirmation is required
      const needsEmailConfirmation = !data.session;
      set({ session: data.session, user: data.user });
      return { error: null, needsEmailConfirmation };
    } catch (err: unknown) {
      return { error: err as Error, needsEmailConfirmation: false };
    }
  },

  signOut: async () => {
    try {
      await supabase.auth.signOut();
    } finally {
      set({ user: null, session: null });
    }
  },
}));
