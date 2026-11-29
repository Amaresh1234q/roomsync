import React, { useEffect, useState } from 'react';
import { Card, Button, Avatar, Badge, Input } from '@/components/ui';
import { ScrollReveal } from '@/components/animations';
import { useAuthStore } from '@/stores/authStore';
import { useProfileStore } from '@/stores/profileStore';
import { toast } from 'sonner';
import {
  MapPin,
  GraduationCap,
  Briefcase,
  Home,
  Clock,
  Shield,
  Edit3,
  Check,
  X,
  Upload,
  Lock,
  Compass,
  RotateCcw,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const ProfilePage: React.FC = () => {
  const { user } = useAuthStore();
  const {
    profile,
    lifestyle,
    interests,
    fetchProfile,
    updateProfile,
    uploadAvatar,
  } = useProfileStore();

  const [isEditingBasic, setIsEditingBasic] = useState(false);
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [college, setCollege] = useState('');
  const [courseOrJob, setCourseOrJob] = useState('');
  const [currentCity, setCurrentCity] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (user?.id) {
      fetchProfile(user.id);
    }
  }, [user, fetchProfile]);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setBio(profile.bio || '');
      setCollege(profile.college || '');
      setCourseOrJob(profile.course_or_occupation || '');
      setCurrentCity(profile.current_city || '');
    }
  }, [profile]);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user?.id) return;

    setIsUploading(true);
    const { error } = await uploadAvatar(user.id, file);
    setIsUploading(false);

    if (error) {
      toast.error('Failed to upload avatar image.');
    } else {
      toast.success('Profile photo updated!');
    }
  };

  const saveBasicInfo = async () => {
    if (!fullName.trim()) {
      toast.error('Name cannot be empty.');
      return;
    }

    const { error } = await updateProfile({
      full_name: fullName.trim(),
      bio: bio.trim(),
      college: college.trim(),
      course_or_occupation: courseOrJob.trim(),
      current_city: currentCity.trim(),
    });

    if (error) {
      toast.error('Could not save changes.');
    } else {
      toast.success('Profile updated successfully!');
      setIsEditingBasic(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Page Title & Onboarding Link */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-[rgba(245,239,226,0.45)] mb-1">
            Identity &amp; Habits
          </p>
          <h1 className="font-display font-normal text-3xl sm:text-4xl text-[#f5efe2] uppercase tracking-[-0.01em] leading-none">
            My Profile &amp; Preferences
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1.5">
            Manage your personal identity, lifestyle tags, and privacy settings.
          </p>
        </div>

        <Link to="/onboarding">
          <Button
            variant="secondary"
            size="sm"
            icon={<RotateCcw className="w-3.5 h-3.5" />}
          >
            Launch Setup Wizard
          </Button>
        </Link>
      </div>

      {/* Editorial Hero Profile Card */}
      <ScrollReveal>
        <div>
          <Card
            variant="default"
            padding="lg"
            className="bg-[#090908] border-[rgba(245,239,226,0.14)] relative overflow-hidden"
          >
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left w-full sm:w-auto">
                {/* Avatar with Camera upload button */}
                <div className="relative group">
                  <Avatar
                    name={profile?.full_name || user?.email || 'User'}
                    src={profile?.avatar_url}
                    size="2xl"
                    ring
                  />
                  <label className="absolute bottom-0 right-0 p-2 rounded-full bg-gold-primary text-dark-base shadow-lg cursor-pointer hover:scale-110 active:scale-95 transition-all">
                    <Upload className="w-3.5 h-3.5" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      disabled={isUploading}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Identity Information */}
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <h2 className="text-2xl font-bold font-heading text-white">
                      {profile?.full_name || 'RoomSync Member'}
                    </h2>
                    {profile?.age && (
                      <span className="text-lg font-light text-text-tertiary">
                        ({profile.age})
                      </span>
                    )}
                    <Badge variant="gold" size="sm">
                      Verified
                    </Badge>
                  </div>

                  <p className="text-sm text-text-secondary flex flex-wrap items-center justify-center sm:justify-start gap-3">
                    {profile?.course_or_occupation && (
                      <span className="flex items-center gap-1">
                        <Briefcase className="w-3.5 h-3.5 text-gold-primary" />
                        {profile.course_or_occupation}
                      </span>
                    )}
                    {profile?.college && (
                      <span className="flex items-center gap-1">
                        <GraduationCap className="w-3.5 h-3.5 text-gold-primary" />
                        {profile.college}
                      </span>
                    )}
                    {profile?.current_city && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-gold-primary" />
                        {profile.current_city}
                      </span>
                    )}
                  </p>

                  {profile?.bio && (
                    <p className="text-xs sm:text-sm text-text-tertiary max-w-xl pt-1 italic">
                      "{profile.bio}"
                    </p>
                  )}
                </div>
              </div>

              {/* Action: Edit Profile */}
              <div className="self-center sm:self-auto shrink-0">
                <Button
                  variant={isEditingBasic ? 'secondary' : 'outline'}
                  size="sm"
                  onClick={() => setIsEditingBasic(!isEditingBasic)}
                  icon={isEditingBasic ? <X className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
                >
                  {isEditingBasic ? 'Cancel' : 'Edit Info'}
                </Button>
              </div>
            </div>

            {/* Quick Edit Panel */}
            {isEditingBasic && (
              <div className="mt-6 pt-6 border-t border-dark-border/60 grid grid-cols-1 sm:grid-cols-2 gap-4 animate-slide-down">
                <Input
                  label="Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
                <Input
                  label="Current City"
                  value={currentCity}
                  onChange={(e) => setCurrentCity(e.target.value)}
                />
                <Input
                  label="Occupation / Degree"
                  value={courseOrJob}
                  onChange={(e) => setCourseOrJob(e.target.value)}
                />
                <Input
                  label="College / Organization"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                />
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-medium text-text-secondary">Short Bio</label>
                  <textarea
                    rows={2}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full bg-dark-card border border-dark-border rounded-xl p-3 text-xs text-text-primary outline-none focus:border-gold-primary/50"
                  />
                </div>
                <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                  <Button variant="secondary" size="sm" onClick={() => setIsEditingBasic(false)}>
                    Cancel
                  </Button>
                  <Button variant="primary" size="sm" onClick={saveBasicInfo} icon={<Check className="w-3.5 h-3.5" />}>
                    Save Changes
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </div>
      </ScrollReveal>

      {/* Profile Sections Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Accommodation Preferences */}
        <ScrollReveal delay={0.1}>
          <Card variant="glass" padding="md" className="h-full space-y-4">
            <div className="flex items-center justify-between border-b border-dark-border/50 pb-3">
              <h3 className="font-bold font-heading text-sm text-gold-light flex items-center gap-2">
                <Home className="w-4 h-4 text-gold-primary" />
                Accommodation Preferences
              </h3>
              <Badge variant="gold" size="sm">
                {profile?.looking_for ? `Looking for ${profile.looking_for.toUpperCase()}` : 'Looking for Both'}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-dark-card/60 border border-dark-border/60">
                <span className="text-text-tertiary block">Monthly Budget</span>
                <span className="font-semibold text-text-primary text-sm font-mono text-gold-primary">
                  ₹{(profile?.monthly_rent_budget || 12000).toLocaleString('en-IN')}/mo
                </span>
              </div>

              <div className="p-3 rounded-xl bg-dark-card/60 border border-dark-border/60">
                <span className="text-text-tertiary block">Room Type</span>
                <span className="font-semibold text-text-primary text-sm capitalize">
                  {profile?.preferred_room_type || 'Private Room'}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-dark-card/60 border border-dark-border/60">
                <span className="text-text-tertiary block">Furnishing</span>
                <span className="font-semibold text-text-primary text-sm capitalize">
                  {profile?.furnished_preference || 'Furnished'}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-dark-card/60 border border-dark-border/60">
                <span className="text-text-tertiary block">Preferred Area</span>
                <span className="font-semibold text-text-primary text-sm">
                  {profile?.preferred_accommodation_location || 'Any Prime Area'}
                </span>
              </div>
            </div>
          </Card>
        </ScrollReveal>

        {/* Daily Routine & Lifestyle */}
        <ScrollReveal delay={0.15}>
          <Card variant="glass" padding="md" className="h-full space-y-4">
            <div className="flex items-center justify-between border-b border-dark-border/50 pb-3">
              <h3 className="font-bold font-heading text-sm text-gold-light flex items-center gap-2">
                <Clock className="w-4 h-4 text-gold-primary" />
                Lifestyle & Routine
              </h3>
              <Badge variant="default" size="sm">
                {lifestyle?.daily_routine || 'Flexible'}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-dark-card/60 border border-dark-border/60">
                <span className="text-text-tertiary block">Sleep Time</span>
                <span className="font-semibold text-text-primary">
                  {lifestyle?.sleep_time || '11:00 PM'}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-dark-card/60 border border-dark-border/60">
                <span className="text-text-tertiary block">Cleanliness</span>
                <span className="font-semibold text-text-primary capitalize">
                  {lifestyle?.cleanliness?.replace('_', ' ') || 'Clean & Tidy'}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-dark-card/60 border border-dark-border/60">
                <span className="text-text-tertiary block">Diet / Food</span>
                <span className="font-semibold text-text-primary capitalize">
                  {lifestyle?.food_habits?.replace('_', ' ') || 'Vegetarian'}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-dark-card/60 border border-dark-border/60">
                <span className="text-text-tertiary block">Work / Study</span>
                <span className="font-semibold text-text-primary uppercase">
                  {lifestyle?.work_location || 'College / Office'}
                </span>
              </div>
            </div>
          </Card>
        </ScrollReveal>

        {/* Interests & Hobbies */}
        <ScrollReveal delay={0.2}>
          <Card variant="glass" padding="md" className="h-full space-y-4">
            <div className="flex items-center justify-between border-b border-dark-border/50 pb-3">
              <h3 className="font-bold font-heading text-sm text-gold-light flex items-center gap-2">
                <Compass className="w-4 h-4 text-gold-primary" />
                Interests & Passions
              </h3>
              <span className="text-xs text-text-tertiary">
                {interests.length} selected
              </span>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {interests.length > 0 ? (
                interests.map((item) => (
                  <span
                    key={item.id}
                    className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-gold-primary/10 border border-gold-primary/30 text-gold-light"
                  >
                    {item.interest_name}
                  </span>
                ))
              ) : (
                <p className="text-xs text-text-muted">
                  No interests added yet. Launch setup wizard to select your hobbies!
                </p>
              )}
            </div>
          </Card>
        </ScrollReveal>

        {/* Privacy & Guard Settings */}
        <ScrollReveal delay={0.25}>
          <Card variant="glass" padding="md" className="h-full space-y-4">
            <div className="flex items-center justify-between border-b border-dark-border/50 pb-3">
              <h3 className="font-bold font-heading text-sm text-gold-light flex items-center gap-2">
                <Shield className="w-4 h-4 text-gold-primary" />
                Privacy & Data Security
              </h3>
              <Badge variant="success" size="sm">
                Protected
              </Badge>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-dark-card/60 border border-dark-border/60">
                <span className="text-text-secondary flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5 text-gold-primary" />
                  Exact Budget Visibility
                </span>
                <span className="text-text-tertiary font-mono">
                  {profile?.privacy_settings?.show_budget ? 'Public' : 'Private (Matching Only)'}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-dark-card/60 border border-dark-border/60">
                <span className="text-text-secondary flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5 text-gold-primary" />
                  Habits & Smoking Status
                </span>
                <span className="text-text-tertiary font-mono">
                  {profile?.privacy_settings?.show_habits ? 'Public' : 'Private (Matching Only)'}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-dark-card/60 border border-dark-border/60">
                <span className="text-text-secondary flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5 text-gold-primary" />
                  Financial Expense Splits
                </span>
                <span className="text-text-tertiary font-mono">
                  {profile?.privacy_settings?.show_financial ? 'Public' : 'Private (Matching Only)'}
                </span>
              </div>
            </div>
          </Card>
        </ScrollReveal>
      </div>
    </div>
  );
};

export default ProfilePage;
