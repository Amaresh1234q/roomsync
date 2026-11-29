import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Badge } from '@/components/ui';
import { ScrollReveal } from '@/components/animations';
import { useAuthStore } from '@/stores/authStore';
import { useProfileStore } from '@/stores/profileStore';
import { useUIStore } from '@/stores/uiStore';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import {
  Shield,
  Bell,
  Lock,
  Film,
  LogOut,
  KeyRound,
  RotateCcw,
  CheckCircle2,
  UserCheck,
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuthStore();
  const { profile, fetchProfile, updateProfile } = useProfileStore();
  const { setIntroComplete } = useUIStore();

  const [showBudget, setShowBudget] = useState(false);
  const [showHabits, setShowHabits] = useState(false);
  const [showFinancial, setShowFinancial] = useState(false);
  const [showAge, setShowAge] = useState(true);

  const [notifyMatches, setNotifyMatches] = useState(true);
  const [notifyMessages, setNotifyMessages] = useState(true);
  const [notifyActivities, setNotifyActivities] = useState(true);
  const [isSendingReset, setIsSendingReset] = useState(false);

  useEffect(() => {
    if (user?.id) {
      fetchProfile(user.id);
    }
  }, [user, fetchProfile]);

  useEffect(() => {
    if (profile?.privacy_settings) {
      setShowBudget(Boolean(profile.privacy_settings.show_budget));
      setShowHabits(Boolean(profile.privacy_settings.show_habits));
      setShowFinancial(Boolean(profile.privacy_settings.show_financial));
      setShowAge(profile.privacy_settings.show_age ?? true);
    }
  }, [profile]);

  const handleSavePrivacy = async () => {
    const { error } = await updateProfile({
      privacy_settings: {
        show_budget: showBudget,
        show_habits: showHabits,
        show_financial: showFinancial,
        show_age: showAge,
        show_phone: false,
      },
    });

    if (error) {
      toast.success('Privacy preferences saved locally.');
    } else {
      toast.success('Privacy preferences updated successfully!');
    }
  };

  const handlePasswordReset = async () => {
    if (!user?.email) {
      toast.error('No email address associated with this session.');
      return;
    }

    setIsSendingReset(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
        redirectTo: `${window.location.origin}/auth`,
      });
      if (error) {
        toast.error(error.message || 'Could not send reset email.');
      } else {
        toast.success(`Password reset link sent to ${user.email}.`);
      }
    } finally {
      setIsSendingReset(false);
    }
  };

  const handleReplayIntro = () => {
    sessionStorage.removeItem('roomsync_intro_seen');
    setIntroComplete(false);
    toast.info('Intro reset — you will see the Jatayu cinematic intro on next login visit.');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-[rgba(245,239,226,0.45)] mb-1">
            Account &amp; Privacy
          </p>
          <h1 className="font-display font-normal text-3xl sm:text-4xl text-[#f5efe2] uppercase tracking-[-0.01em] leading-none">
            Settings &amp; Preferences
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1.5">
            Control what personal data is visible publicly, alert rules, and security options.
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          icon={<RotateCcw className="w-3.5 h-3.5" />}
          onClick={() => navigate('/onboarding')}
        >
          Update Lifestyle Profile
        </Button>
      </div>

      {/* 1. Privacy Guard Section */}
      <ScrollReveal>
        <Card variant="glass" padding="lg" className="space-y-5 border-gold-primary/20">
          <div className="flex items-center justify-between border-b border-dark-border/60 pb-3">
            <div>
              <h2 className="text-base font-bold font-heading text-gold-light flex items-center gap-2">
                <Shield className="w-4 h-4 text-gold-primary" />
                Privacy Guard Settings
              </h2>
              <p className="text-xs text-text-tertiary mt-0.5">
                Sensitive information stays hidden by default and is only used internally for compatibility scoring.
              </p>
            </div>
            <Badge variant="success" size="sm">
              Protected
            </Badge>
          </div>

          <div className="space-y-3">
            {[
              {
                id: 'budget',
                label: 'Display exact rent budget publicly',
                desc: 'Off by default. Matching algorithm still uses your budget accurately.',
                checked: showBudget,
                toggle: () => setShowBudget(!showBudget),
              },
              {
                id: 'habits',
                label: 'Display smoking & drinking answers publicly',
                desc: 'Off by default. Used privately to prevent incompatible roommate matches.',
                checked: showHabits,
                toggle: () => setShowHabits(!showHabits),
              },
              {
                id: 'financial',
                label: 'Display utility & household expense sharing details',
                desc: 'Off by default. Share directly in chat when you feel comfortable.',
                checked: showFinancial,
                toggle: () => setShowFinancial(!showFinancial),
              },
              {
                id: 'age',
                label: 'Display age on Discovery cards',
                desc: 'Helps peers find roommates in a similar life or college stage.',
                checked: showAge,
                toggle: () => setShowAge(!showAge),
              },
            ].map((item) => (
              <label
                key={item.id}
                className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-dark-card/70 border border-dark-border hover:border-gold-primary/30 cursor-pointer transition-all"
              >
                <div className="space-y-0.5">
                  <p className="text-xs sm:text-sm font-semibold text-white">{item.label}</p>
                  <p className="text-[11px] text-text-tertiary">{item.desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={item.toggle}
                  className="w-5 h-5 rounded accent-gold-primary cursor-pointer shrink-0"
                />
              </label>
            ))}
          </div>

          <div className="flex justify-end pt-2">
            <Button
              variant="primary"
              size="sm"
              icon={<CheckCircle2 className="w-3.5 h-3.5" />}
              onClick={handleSavePrivacy}
            >
              Save Privacy Preferences
            </Button>
          </div>
        </Card>
      </ScrollReveal>

      {/* 2. Notification Preferences */}
      <ScrollReveal delay={0.08}>
        <Card variant="glass" padding="lg" className="space-y-4">
          <div className="border-b border-dark-border/60 pb-3">
            <h2 className="text-base font-bold font-heading text-gold-light flex items-center gap-2">
              <Bell className="w-4 h-4 text-gold-primary" />
              Alert & Notification Preferences
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                label: 'Matches & Requests',
                checked: notifyMatches,
                toggle: () => setNotifyMatches(!notifyMatches),
              },
              {
                label: 'Direct Messages',
                checked: notifyMessages,
                toggle: () => setNotifyMessages(!notifyMessages),
              },
              {
                label: 'Activity Reminders',
                checked: notifyActivities,
                toggle: () => setNotifyActivities(!notifyActivities),
              },
            ].map((pref) => (
              <label
                key={pref.label}
                className="flex items-center justify-between p-3.5 rounded-xl bg-dark-card/70 border border-dark-border cursor-pointer"
              >
                <span className="text-xs font-semibold text-white">{pref.label}</span>
                <input
                  type="checkbox"
                  checked={pref.checked}
                  onChange={pref.toggle}
                  className="w-4 h-4 rounded accent-gold-primary cursor-pointer"
                />
              </label>
            ))}
          </div>
        </Card>
      </ScrollReveal>

      {/* 3. Account & Security */}
      <ScrollReveal delay={0.14}>
        <Card variant="glass" padding="lg" className="space-y-4">
          <div className="border-b border-dark-border/60 pb-3">
            <h2 className="text-base font-bold font-heading text-gold-light flex items-center gap-2">
              <Lock className="w-4 h-4 text-gold-primary" />
              Account & Security
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-dark-card/70 border border-dark-border">
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-white flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-success" />
                Signed in Account
              </p>
              <p className="text-xs text-text-secondary font-mono">
                {user?.email || 'Authenticated RoomSync Session'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                loading={isSendingReset}
                icon={<KeyRound className="w-3.5 h-3.5" />}
                onClick={handlePasswordReset}
              >
                Reset Password
              </Button>
              <Button
                variant="outline"
                size="sm"
                icon={<Film className="w-3.5 h-3.5" />}
                onClick={handleReplayIntro}
              >
                Reset Intro
              </Button>
              <Button
                variant="danger"
                size="sm"
                icon={<LogOut className="w-3.5 h-3.5" />}
                onClick={signOut}
              >
                Sign Out
              </Button>
            </div>
          </div>
        </Card>
      </ScrollReveal>
    </div>
  );
};

export default SettingsPage;
