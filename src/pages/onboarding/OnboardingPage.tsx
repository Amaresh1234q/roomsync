import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Input, Button, Avatar } from '@/components/ui';
import { AmbientBackground } from '@/components/animations';
import { useAuthStore } from '@/stores/authStore';
import { useProfileStore } from '@/stores/profileStore';
import { toast } from 'sonner';
import {
  User,
  Home,
  Clock,
  Heart,
  ShieldCheck,
  ChevronRight,
  ChevronLeft,
  Upload,
  Check,
  Plus,
  Compass,
} from 'lucide-react';
import gsap from 'gsap';

const predefinedInterests = [
  'Sports',
  'Gaming',
  'Movies & Cinema',
  'Music & Concerts',
  'Travelling',
  'Trekking & Hiking',
  'Fitness & Gym',
  'Cooking & Food',
  'Coding & Tech',
  'Photography',
  'Reading & Books',
  'Social Outings',
  'Cricket',
  'Badminton',
  'Board Games',
];

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const {
    profile,
    fetchProfile,
    updateProfile,
    updateLifestyle,
    updateFinancial,
    updatePersonality,
    setInterests,
    uploadAvatar,
    completeOnboarding,
  } = useProfileStore();

  const [step, setStep] = useState(1);
  const totalSteps = 6;
  const stepContainerRef = useRef<HTMLDivElement>(null);

  // Step 1: Basic Info
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState<number | ''>('');
  const [gender, setGender] = useState('Prefer not to say');
  const [bio, setBio] = useState('');
  const [college, setCollege] = useState('');
  const [courseOrJob, setCourseOrJob] = useState('');
  const [currentCity, setCurrentCity] = useState('');
  const [preferredLocation, setPreferredLocation] = useState('');
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  // Step 2: Accommodation
  const [lookingFor, setLookingFor] = useState<'roommate' | 'friendship' | 'both'>('both');
  const [preferredAccommodationLocation, setPreferredAccommodationLocation] = useState('');
  const [rentBudget, setRentBudget] = useState(12000);
  const [roomType, setRoomType] = useState<'private' | 'shared'>('private');
  const [furnishedPref, setFurnishedPref] = useState<'furnished' | 'unfurnished' | 'any'>('furnished');
  const [maxCommuteDistance, setMaxCommuteDistance] = useState(10);
  const [moveInDate, setMoveInDate] = useState('');

  // Step 3: Lifestyle
  const [sleepTime, setSleepTime] = useState('11:00 PM');
  const [wakeTime, setWakeTime] = useState('07:00 AM');
  const [dailyRoutine, setDailyRoutine] = useState('Flexible');
  const [cleanliness, setCleanliness] = useState<'very_clean' | 'clean' | 'moderate' | 'relaxed'>('clean');
  const [cleaningFreq, setCleaningFreq] = useState('Alternate days');
  const [foodHabit, setFoodHabit] = useState<'vegetarian' | 'non_vegetarian' | 'vegan' | 'eggetarian'>('vegetarian');
  const [cookingFreq, setCookingFreq] = useState('Cook daily');
  const [workLocation, setWorkLocation] = useState<'wfh' | 'office' | 'college' | 'hybrid'>('college');
  const [noiseTolerance, setNoiseTolerance] = useState<'low' | 'medium' | 'high'>('medium');
  const [personalSpace, setPersonalSpace] = useState<'need_a_lot' | 'moderate' | 'very_social'>('moderate');
  const [guestPref, setGuestPref] = useState('Weekends only with notice');

  // Step 4: Personal Habits & Financials
  const [smoking, setSmoking] = useState<'yes' | 'no'>('no');
  const [drinking, setDrinking] = useState<'yes' | 'no' | 'occasionally'>('no');
  const [petPref, setPetPref] = useState('Love pets');
  const [fitnessHabit, setFitnessHabit] = useState('Regular gym/fitness');
  const [acUsage, setAcUsage] = useState('Night only');
  const [electricitySharing, setElectricitySharing] = useState('Equal split');
  const [internetSharing, setInternetSharing] = useState('Equal split');
  const [grocerySharing, setGrocerySharing] = useState('Shared basic items');

  // Step 5: Interests & Personality
  const [selectedInterests, setSelectedInterests] = useState<string[]>([
    'Gaming',
    'Coding & Tech',
    'Music & Concerts',
  ]);
  const [customInterest, setCustomInterest] = useState('');
  const [personalityType, setPersonalityType] = useState<'introvert' | 'extrovert' | 'ambivert'>('ambivert');
  const [commStyle, setCommStyle] = useState('Direct & friendly');
  const [weekendPref, setWeekendPref] = useState('Balance of chilling and exploring');

  // Step 6: Privacy Settings
  const [showBudget, setShowBudget] = useState(false);
  const [showHabits, setShowHabits] = useState(false);
  const [showFinancial, setShowFinancial] = useState(false);
  const [showAge, setShowAge] = useState(true);

  // Initialize data on mount
  useEffect(() => {
    if (user?.id) {
      fetchProfile(user.id);
    }
  }, [user, fetchProfile]);

  // Sync loaded profile into state
  useEffect(() => {
    if (profile) {
      if (profile.full_name) setFullName(profile.full_name);
      if (profile.age) setAge(profile.age);
      if (profile.gender) setGender(profile.gender);
      if (profile.bio) setBio(profile.bio);
      if (profile.college) setCollege(profile.college);
      if (profile.course_or_occupation) setCourseOrJob(profile.course_or_occupation);
      if (profile.current_city) setCurrentCity(profile.current_city);
      if (profile.preferred_location) setPreferredLocation(profile.preferred_location);
      if (profile.avatar_url) setAvatarPreview(profile.avatar_url);
      if (profile.monthly_rent_budget) setRentBudget(profile.monthly_rent_budget);
      if (profile.looking_for) setLookingFor(profile.looking_for);
    }
  }, [profile]);

  // Animate step transitions
  useEffect(() => {
    const el = stepContainerRef.current;
    if (!el) return;
    gsap.fromTo(
      el,
      { opacity: 0, x: 25, scale: 0.98 },
      { opacity: 1, x: 0, scale: 1, duration: 0.45, ease: 'power3.out' }
    );
  }, [step]);

  // Handle avatar file selection
  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user?.id) return;

    // Show instant local preview
    const objectUrl = URL.createObjectURL(file);
    setAvatarPreview(objectUrl);

    setIsUploadingAvatar(true);
    const { url, error } = await uploadAvatar(user.id, file);
    setIsUploadingAvatar(false);

    if (error) {
      toast.error('Failed to upload picture. Will use local image.');
    } else if (url) {
      setAvatarPreview(url);
      toast.success('Avatar uploaded successfully!');
    }
  };

  // Toggle Interest Chip
  const toggleInterest = (interest: string) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter((i) => i !== interest));
    } else {
      setSelectedInterests([...selectedInterests, interest]);
    }
  };

  const addCustomInterest = () => {
    const trimmed = customInterest.trim();
    if (!trimmed) return;
    if (!selectedInterests.includes(trimmed)) {
      setSelectedInterests([...selectedInterests, trimmed]);
    }
    setCustomInterest('');
  };

  // Step Navigation & Save
  const handleNext = async () => {
    if (step === 1 && !fullName.trim()) {
      toast.error('Please enter your full name.');
      return;
    }

    if (step < totalSteps) {
      setStep(step + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // Final step: Save everything!
      await saveAllData();
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const saveAllData = async () => {
    toast.loading('Saving your RoomSync profile...');

    try {
      // 1. Profile updates
      await updateProfile({
        full_name: fullName.trim() || 'RoomSync Member',
        age: age ? Number(age) : null,
        gender,
        bio,
        college,
        course_or_occupation: courseOrJob,
        current_city: currentCity,
        preferred_location: preferredLocation,
        looking_for: lookingFor,
        preferred_accommodation_location: preferredAccommodationLocation,
        monthly_rent_budget: rentBudget,
        preferred_room_type: roomType,
        furnished_preference: furnishedPref,
        max_commute_distance: maxCommuteDistance,
        move_in_date: moveInDate || null,
        privacy_settings: {
          show_budget: showBudget,
          show_habits: showHabits,
          show_financial: showFinancial,
          show_age: showAge,
          show_phone: false,
        },
      });

      // 2. Lifestyle habits
      await updateLifestyle({
        sleep_time: sleepTime,
        wake_time: wakeTime,
        daily_routine: dailyRoutine,
        cleanliness,
        cleaning_frequency: cleaningFreq,
        food_habits: foodHabit,
        cooking_frequency: cookingFreq,
        work_location: workLocation,
        noise_tolerance: noiseTolerance,
        personal_space: personalSpace,
        guest_preferences: guestPref,
        smoking,
        drinking,
        pet_preference: petPref,
        fitness_habits: fitnessHabit,
        ac_usage: acUsage,
      });

      // 3. Financial preferences
      await updateFinancial({
        rent_budget: rentBudget,
        electricity_sharing: electricitySharing,
        internet_sharing: internetSharing,
        grocery_sharing: grocerySharing,
      });

      // 4. Interests
      await setInterests(selectedInterests);

      // 5. Personality
      await updatePersonality({
        personality_type: personalityType,
        communication_style: commStyle,
        weekend_preferences: weekendPref,
      });

      // Mark complete
      await completeOnboarding();

      toast.dismiss();
      toast.success('🎉 Profile setup complete! Welcome to RoomSync.');
      navigate('/dashboard');
    } catch {
      toast.dismiss();
      toast.error('An error occurred while saving. Continuing to dashboard.');
      navigate('/dashboard');
    }
  };

  const progressPercentage = Math.round((step / totalSteps) * 100);

  return (
    <div className="min-h-screen bg-dark-base text-text-primary py-10 px-4 relative overflow-hidden">
      <AmbientBackground />

      <div className="max-w-3xl mx-auto relative z-10 space-y-6">
        {/* Header with Progress */}
        <div className="text-center space-y-3">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[rgba(245,239,226,0.48)] font-medium">
            Profile Setup
          </p>
          <h1 className="font-display font-normal text-4xl sm:text-5xl text-[#f5efe2] uppercase tracking-[-0.012em] leading-none">
            Tell us about yourself.
          </h1>
          <p className="text-sm text-text-secondary max-w-lg mx-auto">
            Your preferences help us match you with compatible roommates and neighbourhoods.
          </p>

          {/* Progress Bar */}
          <div className="pt-4 max-w-md mx-auto space-y-2">
            <div className="flex items-center justify-between text-xs text-text-tertiary">
              <span className="font-medium text-[#f5efe2]">
                Step {step} of {totalSteps}
              </span>
              <span>{progressPercentage}% Completed</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#121210] border border-[rgba(245,239,226,0.1)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#f5efe2] transition-all duration-500"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Wizard Step Card */}
        <div ref={stepContainerRef}>
          <Card variant="glass" padding="lg" className="border-gold-primary/20 shadow-2xl backdrop-blur-2xl">
            {/* STEP 1: Basic Identity */}
            {step === 1 && (
              <div className="space-y-6">
                <div className="border-b border-dark-border/60 pb-4">
                  <h2 className="text-xl font-bold font-heading text-gold-light flex items-center gap-2">
                    <User className="w-5 h-5 text-gold-primary" />
                    Basic Personal Information
                  </h2>
                  <p className="text-xs text-text-secondary mt-1">
                    Your public profile identity. First impressions matter!
                  </p>
                </div>

                {/* Avatar Uploader */}
                <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-2xl bg-dark-card/60 border border-dark-border/80">
                  <Avatar
                    name={fullName || 'You'}
                    src={avatarPreview}
                    size="2xl"
                    ring
                  />
                  <div className="text-center sm:text-left space-y-2 flex-1">
                    <p className="text-sm font-semibold text-text-primary">Profile Picture</p>
                    <p className="text-xs text-text-tertiary">
                      Upload a clean, friendly photo (JPG, PNG or WebP)
                    </p>
                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gold-primary/10 hover:bg-gold-primary/20 border border-gold-primary/30 text-gold-light text-xs font-semibold cursor-pointer transition-all">
                      <Upload className="w-4 h-4" />
                      <span>{isUploadingAvatar ? 'Uploading...' : 'Choose Photo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Full Name *"
                    placeholder="e.g. Amaresh Kumar"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />

                  <Input
                    label="Age"
                    type="number"
                    placeholder="e.g. 21"
                    value={age}
                    onChange={(e) => setAge(e.target.value ? Number(e.target.value) : '')}
                  />

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-secondary">Gender</label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-full bg-dark-card border border-dark-border rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus:border-gold-primary/50"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Non-binary">Non-binary</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                  </div>

                  <Input
                    label="College / University"
                    placeholder="e.g. IIT Bombay / PES University"
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                  />

                  <Input
                    label="Degree or Occupation"
                    placeholder="e.g. B.Tech CS / Software Engineer"
                    value={courseOrJob}
                    onChange={(e) => setCourseOrJob(e.target.value)}
                  />

                  <Input
                    label="Current City"
                    placeholder="e.g. Bengaluru / Mumbai"
                    value={currentCity}
                    onChange={(e) => setCurrentCity(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-text-secondary">
                    Short Bio / About Me
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Tell potential roommates a bit about yourself, your hobbies, and what you're looking for..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full bg-dark-card border border-dark-border rounded-xl p-4 text-sm text-text-primary placeholder:text-text-muted outline-none focus:border-gold-primary/50 focus:ring-1 focus:ring-gold-primary/20 resize-none"
                  />
                </div>
              </div>
            )}

            {/* STEP 2: Accommodation Preferences */}
            {step === 2 && (
              <div className="space-y-6">
                <div className="border-b border-dark-border/60 pb-4">
                  <h2 className="text-xl font-bold font-heading text-gold-light flex items-center gap-2">
                    <Home className="w-5 h-5 text-gold-primary" />
                    Accommodation Preferences
                  </h2>
                  <p className="text-xs text-text-secondary mt-1">
                    What kind of stay and roommate setup are you searching for?
                  </p>
                </div>

                {/* Looking For */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-text-secondary">
                    I am Looking For
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: 'roommate', label: 'Roommate', desc: 'Find flatmates' },
                      { id: 'friendship', label: 'Friendship', desc: 'Connect locally' },
                      { id: 'both', label: 'Both', desc: 'Roommate & friends' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setLookingFor(opt.id as any)}
                        className={`p-3.5 rounded-xl border text-center transition-colors cursor-pointer ${
                          lookingFor === opt.id
                            ? 'bg-[#f5efe2] border-[#f5efe2] text-[#151510]'
                            : 'bg-[#0c0c0a] border-[rgba(245,239,226,0.12)] text-text-secondary hover:border-[rgba(245,239,226,0.3)]'
                        }`}
                      >
                        <p className="text-sm font-semibold">{opt.label}</p>
                        <p className="text-[11px] text-text-tertiary mt-0.5">{opt.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Monthly Rent Budget Slider */}
                <div className="p-4 rounded-xl bg-dark-card/60 border border-dark-border space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-text-secondary">
                      Monthly Rent Budget
                    </label>
                    <span className="text-base font-bold font-mono text-gold-primary">
                      ₹{rentBudget.toLocaleString('en-IN')}/mo
                    </span>
                  </div>
                  <input
                    type="range"
                    min={3000}
                    max={50000}
                    step={500}
                    value={rentBudget}
                    onChange={(e) => setRentBudget(Number(e.target.value))}
                    className="w-full accent-gold-primary cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-text-tertiary">
                    <span>₹3,000</span>
                    <span>₹25,000</span>
                    <span>₹50,000+</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Preferred Neighborhood / Area"
                    placeholder="e.g. Koramangala, Indiranagar, HSR"
                    value={preferredAccommodationLocation}
                    onChange={(e) => setPreferredAccommodationLocation(e.target.value)}
                  />

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-secondary">
                      Room Type Preference
                    </label>
                    <select
                      value={roomType}
                      onChange={(e) => setRoomType(e.target.value as any)}
                      className="w-full bg-dark-card border border-dark-border rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus:border-gold-primary/50"
                    >
                      <option value="private">Private Room (1 BHK / Own room)</option>
                      <option value="shared">Shared Room (2+ sharing)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-secondary">
                      Furnishing Preference
                    </label>
                    <select
                      value={furnishedPref}
                      onChange={(e) => setFurnishedPref(e.target.value as any)}
                      className="w-full bg-dark-card border border-dark-border rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus:border-gold-primary/50"
                    >
                      <option value="furnished">Fully Furnished</option>
                      <option value="unfurnished">Semi / Unfurnished</option>
                      <option value="any">Any / Flexible</option>
                    </select>
                  </div>

                  <Input
                    label="Move-in Target Date"
                    type="date"
                    value={moveInDate}
                    onChange={(e) => setMoveInDate(e.target.value)}
                  />

                  <Input
                    label="Max Commute Distance (km)"
                    type="number"
                    min={1}
                    max={50}
                    value={maxCommuteDistance}
                    onChange={(e) => setMaxCommuteDistance(Number(e.target.value) || 10)}
                  />
                </div>
              </div>
            )}

            {/* STEP 3: Lifestyle & Daily Habits */}
            {step === 3 && (
              <div className="space-y-6">
                <div className="border-b border-dark-border/60 pb-4">
                  <h2 className="text-xl font-bold font-heading text-gold-light flex items-center gap-2">
                    <Clock className="w-5 h-5 text-gold-primary" />
                    Lifestyle & Daily Routine
                  </h2>
                  <p className="text-xs text-text-secondary mt-1">
                    Finding compatible daily rhythm prevents 90% of roommate friction.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-secondary">
                      Sleep Schedule
                    </label>
                    <select
                      value={sleepTime}
                      onChange={(e) => setSleepTime(e.target.value)}
                      className="w-full bg-dark-card border border-dark-border rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus:border-gold-primary/50"
                    >
                      <option value="10:00 PM">Before 10:00 PM</option>
                      <option value="11:00 PM">Around 11:00 PM</option>
                      <option value="12:00 AM">Midnight (12:00 AM)</option>
                      <option value="01:00 AM">Late Night (1:00 AM+)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-secondary">
                      Wake-up Schedule
                    </label>
                    <select
                      value={wakeTime}
                      onChange={(e) => setWakeTime(e.target.value)}
                      className="w-full bg-dark-card border border-dark-border rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus:border-gold-primary/50"
                    >
                      <option value="06:00 AM">Early Bird (Around 6:00 AM)</option>
                      <option value="07:00 AM">Around 7:00 AM</option>
                      <option value="08:30 AM">Around 8:30 AM</option>
                      <option value="10:00 AM">Late Riser (10:00 AM+)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-secondary">
                      Daily Routine Style
                    </label>
                    <select
                      value={dailyRoutine}
                      onChange={(e) => setDailyRoutine(e.target.value)}
                      className="w-full bg-dark-card border border-dark-border rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus:border-gold-primary/50"
                    >
                      <option value="Early Bird">Early Bird</option>
                      <option value="Night Owl">Night Owl</option>
                      <option value="Flexible">Flexible / Balanced</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-secondary">
                      Cleanliness Standards
                    </label>
                    <select
                      value={cleanliness}
                      onChange={(e) => setCleanliness(e.target.value as any)}
                      className="w-full bg-dark-card border border-dark-border rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus:border-gold-primary/50"
                    >
                      <option value="very_clean">Spotless / Very Clean</option>
                      <option value="clean">Clean & Tidy</option>
                      <option value="moderate">Moderate / Balanced</option>
                      <option value="relaxed">Relaxed</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-secondary">
                      Room Cleaning Frequency
                    </label>
                    <select
                      value={cleaningFreq}
                      onChange={(e) => setCleaningFreq(e.target.value)}
                      className="w-full bg-dark-card border border-dark-border rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus:border-gold-primary/50"
                    >
                      <option value="Daily">Daily</option>
                      <option value="Alternate days">Alternate Days</option>
                      <option value="Weekly">Weekly / Maid Service</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-secondary">
                      Dietary / Food Habit
                    </label>
                    <select
                      value={foodHabit}
                      onChange={(e) => setFoodHabit(e.target.value as any)}
                      className="w-full bg-dark-card border border-dark-border rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus:border-gold-primary/50"
                    >
                      <option value="vegetarian">Vegetarian</option>
                      <option value="non_vegetarian">Non-Vegetarian</option>
                      <option value="eggetarian">Eggetarian</option>
                      <option value="vegan">Vegan</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-secondary">
                      Cooking Frequency
                    </label>
                    <select
                      value={cookingFreq}
                      onChange={(e) => setCookingFreq(e.target.value)}
                      className="w-full bg-dark-card border border-dark-border rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus:border-gold-primary/50"
                    >
                      <option value="Cook daily">Cook Daily</option>
                      <option value="Cook occasionally">Cook Occasionally</option>
                      <option value="Order food / Mess">Order Food / Mess</option>
                      <option value="Hire a cook">Hire a Cook / Maid</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-secondary">
                      Work / Study Mode
                    </label>
                    <select
                      value={workLocation}
                      onChange={(e) => setWorkLocation(e.target.value as any)}
                      className="w-full bg-dark-card border border-dark-border rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus:border-gold-primary/50"
                    >
                      <option value="college">College / University On-Campus</option>
                      <option value="office">Office / Work On-Site</option>
                      <option value="wfh">Work from Home (WFH)</option>
                      <option value="hybrid">Hybrid (WFH + Office)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-secondary">
                      Noise Tolerance
                    </label>
                    <select
                      value={noiseTolerance}
                      onChange={(e) => setNoiseTolerance(e.target.value as any)}
                      className="w-full bg-dark-card border border-dark-border rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus:border-gold-primary/50"
                    >
                      <option value="low">Low (Need quiet space)</option>
                      <option value="medium">Medium (Moderate sounds fine)</option>
                      <option value="high">High (Music & chatter welcome)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-secondary">
                      Personal Space Preference
                    </label>
                    <select
                      value={personalSpace}
                      onChange={(e) => setPersonalSpace(e.target.value as any)}
                      className="w-full bg-dark-card border border-dark-border rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus:border-gold-primary/50"
                    >
                      <option value="need_a_lot">Need plenty of alone time</option>
                      <option value="moderate">Balanced space & bonding</option>
                      <option value="very_social">Very social / open flat</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-secondary">
                      Guest & Visitor Policy
                    </label>
                    <select
                      value={guestPref}
                      onChange={(e) => setGuestPref(e.target.value)}
                      className="w-full bg-dark-card border border-dark-border rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus:border-gold-primary/50"
                    >
                      <option value="Weekends only with notice">Weekends only with notice</option>
                      <option value="Flexible / Anytime">Flexible / Anytime</option>
                      <option value="Advance notice required">Always require advance notice</option>
                      <option value="No overnight guests">No overnight guests</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: Personal Habits & Financial Sharing */}
            {step === 4 && (
              <div className="space-y-6">
                <div className="border-b border-dark-border/60 pb-4">
                  <h2 className="text-xl font-bold font-heading text-gold-light flex items-center gap-2">
                    <Heart className="w-5 h-5 text-gold-primary" />
                    Personal Habits & Household Sharing
                  </h2>
                  <p className="text-xs text-text-secondary mt-1">
                    Note: Sensitive details like smoking/drinking and expense sharing stay strictly private by default.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-secondary">Smoking</label>
                    <select
                      value={smoking}
                      onChange={(e) => setSmoking(e.target.value as any)}
                      className="w-full bg-dark-card border border-dark-border rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus:border-gold-primary/50"
                    >
                      <option value="no">Non-Smoker</option>
                      <option value="yes">Smoker (Balcony / Outside)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-secondary">Drinking</label>
                    <select
                      value={drinking}
                      onChange={(e) => setDrinking(e.target.value as any)}
                      className="w-full bg-dark-card border border-dark-border rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus:border-gold-primary/50"
                    >
                      <option value="no">Non-Drinker</option>
                      <option value="occasionally">Social / Occasional Drinker</option>
                      <option value="yes">Regular Drinker</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-secondary">Pet Preference</label>
                    <select
                      value={petPref}
                      onChange={(e) => setPetPref(e.target.value)}
                      className="w-full bg-dark-card border border-dark-border rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus:border-gold-primary/50"
                    >
                      <option value="Love pets">Love Pets</option>
                      <option value="Have a pet">Have a Pet</option>
                      <option value="Prefer no pets">Prefer No Pets</option>
                      <option value="Allergic to pets">Allergic to Pets</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-secondary">AC Usage Preference</label>
                    <select
                      value={acUsage}
                      onChange={(e) => setAcUsage(e.target.value)}
                      className="w-full bg-dark-card border border-dark-border rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus:border-gold-primary/50"
                    >
                      <option value="Night only">Night Only</option>
                      <option value="Always on">Heavy Usage (Always on)</option>
                      <option value="Summer only">Hot Summers Only</option>
                      <option value="Rarely / Prefer Fan">Rarely / Prefer Fan</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-secondary">Electricity Bill Sharing</label>
                    <select
                      value={electricitySharing}
                      onChange={(e) => setElectricitySharing(e.target.value)}
                      className="w-full bg-dark-card border border-dark-border rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus:border-gold-primary/50"
                    >
                      <option value="Equal split">Equal Split Across Flatmates</option>
                      <option value="Sub-meter for AC">Sub-meter / AC tracked separately</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-secondary">Fitness Habits</label>
                    <select
                      value={fitnessHabit}
                      onChange={(e) => setFitnessHabit(e.target.value)}
                      className="w-full bg-dark-card border border-dark-border rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus:border-gold-primary/50"
                    >
                      <option value="Regular gym/fitness">Regular Gym / Running</option>
                      <option value="Occasional workouts">Occasional Workouts / Yoga</option>
                      <option value="Sports on weekends">Sports on Weekends</option>
                      <option value="Not active right now">Not Focused on Fitness</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-secondary">Internet / WiFi Sharing</label>
                    <select
                      value={internetSharing}
                      onChange={(e) => setInternetSharing(e.target.value)}
                      className="w-full bg-dark-card border border-dark-border rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus:border-gold-primary/50"
                    >
                      <option value="Equal split">Equal Split High-Speed WiFi</option>
                      <option value="Separate connections">Separate Connections</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-secondary">Groceries & Cooking Oil</label>
                    <select
                      value={grocerySharing}
                      onChange={(e) => setGrocerySharing(e.target.value)}
                      className="w-full bg-dark-card border border-dark-border rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus:border-gold-primary/50"
                    >
                      <option value="Shared basic items">Share Basics (Salt, Oil, Spices)</option>
                      <option value="Individual only">Completely Individual</option>
                      <option value="Full meal split">Full Shared Kitchen Split</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 5: Interests & Personality */}
            {step === 5 && (
              <div className="space-y-6">
                <div className="border-b border-dark-border/60 pb-4">
                  <h2 className="text-xl font-bold font-heading text-gold-light flex items-center gap-2">
                    <Compass className="w-5 h-5 text-gold-primary" />
                    Interests & Personality
                  </h2>
                  <p className="text-xs text-text-secondary mt-1">
                    Select your hobbies to connect with flatmates who share your passions.
                  </p>
                </div>

                {/* Personality Switcher */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-text-secondary">Personality Type</label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: 'introvert', label: 'Introvert', desc: 'Calm & quiet' },
                      { id: 'ambivert', label: 'Ambivert', desc: 'Best of both' },
                      { id: 'extrovert', label: 'Extrovert', desc: 'Social & energetic' },
                    ].map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPersonalityType(p.id as any)}
                        className={`p-3 rounded-xl border text-center transition-all ${
                          personalityType === p.id
                            ? 'bg-gold-primary/15 border-gold-primary text-gold-light'
                            : 'bg-dark-card border-dark-border text-text-secondary'
                        }`}
                      >
                        <p className="text-sm font-semibold">{p.label}</p>
                        <p className="text-[11px] text-text-tertiary">{p.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Communication & Weekend Style */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-secondary">
                      Communication Style
                    </label>
                    <select
                      value={commStyle}
                      onChange={(e) => setCommStyle(e.target.value)}
                      className="w-full bg-dark-card border border-dark-border rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus:border-gold-primary/50"
                    >
                      <option value="Direct & friendly">Direct & Friendly</option>
                      <option value="Chill & low-key">Chill & Low-Key</option>
                      <option value="Text first before chatting">Text First / Respectful</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-text-secondary">
                      Weekend Vibe
                    </label>
                    <select
                      value={weekendPref}
                      onChange={(e) => setWeekendPref(e.target.value)}
                      className="w-full bg-dark-card border border-dark-border rounded-xl px-4 py-3 text-sm text-text-primary outline-none focus:border-gold-primary/50"
                    >
                      <option value="Balance of chilling and exploring">Balance of Chilling & Exploring</option>
                      <option value="Outdoors, sports & treks">Outdoors, Sports & Treks</option>
                      <option value="Quiet gaming, movies & rest">Quiet Gaming, Movies & Rest</option>
                    </select>
                  </div>
                </div>

                {/* Interest Badges */}
                <div className="space-y-3">
                  <label className="block text-sm font-medium text-text-secondary">
                    Select Your Hobbies & Activities ({selectedInterests.length} selected)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {predefinedInterests.map((interest) => {
                      const isSelected = selectedInterests.includes(interest);
                      return (
                        <button
                          key={interest}
                          type="button"
                          onClick={() => toggleInterest(interest)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#f5efe2] text-[#151510]'
                              : 'bg-[#0c0c0a] border border-[rgba(245,239,226,0.14)] text-text-secondary hover:border-[rgba(245,239,226,0.35)]'
                          }`}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5" />}
                          <span>{interest}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Add Custom Tag */}
                  <div className="flex gap-2 pt-2">
                    <input
                      type="text"
                      placeholder="Add custom interest (e.g. Anime, Pottery, Squash)..."
                      value={customInterest}
                      onChange={(e) => setCustomInterest(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomInterest())}
                      className="flex-1 bg-dark-card border border-dark-border rounded-xl px-4 py-2 text-xs text-text-primary outline-none focus:border-gold-primary/40"
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={addCustomInterest}
                      icon={<Plus className="w-3.5 h-3.5" />}
                    >
                      Add
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 6: Privacy Guard & Final Review */}
            {step === 6 && (
              <div className="space-y-6">
                <div className="border-b border-dark-border/60 pb-4">
                  <h2 className="text-xl font-bold font-heading text-gold-light flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-gold-primary" />
                    Privacy Guard & Profile Verification
                  </h2>
                  <p className="text-xs text-text-secondary mt-1">
                    RoomSync values your privacy. Choose what is shown publicly on your card vs. used privately for match scoring.
                  </p>
                </div>

                <div className="space-y-3">
                  {[
                    {
                      id: 'budget',
                      label: 'Make exact rent budget public',
                      desc: 'When OFF, only a general price range badge is visible to potential roommates.',
                      checked: showBudget,
                      onChange: () => setShowBudget(!showBudget),
                    },
                    {
                      id: 'habits',
                      label: 'Make smoking & drinking answers public',
                      desc: 'When OFF, these are strictly used inside our backend compatibility calculation.',
                      checked: showHabits,
                      onChange: () => setShowHabits(!showHabits),
                    },
                    {
                      id: 'financial',
                      label: 'Make detailed utility split choices public',
                      checked: showFinancial,
                      onChange: () => setShowFinancial(!showFinancial),
                    },
                    {
                      id: 'age',
                      label: 'Display age on profile card',
                      checked: showAge,
                      onChange: () => setShowAge(!showAge),
                    },
                  ].map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-4 rounded-xl bg-dark-card/60 border border-dark-border"
                    >
                      <div className="space-y-0.5 pr-4">
                        <p className="text-sm font-semibold text-text-primary">{item.label}</p>
                        {item.desc && (
                          <p className="text-xs text-text-tertiary">{item.desc}</p>
                        )}
                      </div>
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={item.onChange}
                        className="w-5 h-5 rounded accent-gold-primary cursor-pointer shrink-0"
                      />
                    </div>
                  ))}
                </div>

                {/* Summary Snapshot Card */}
                <div className="p-4 rounded-2xl bg-gradient-to-br from-gold-primary/10 via-dark-card to-dark-card border border-gold-primary/30 space-y-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={fullName || 'You'} src={avatarPreview} size="lg" ring />
                    <div>
                      <h3 className="font-bold text-base text-white">{fullName || 'Your Name'}</h3>
                      <p className="text-xs text-text-secondary">
                        {courseOrJob || 'Occupation'} • {currentCity || 'City'}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="px-2.5 py-1 rounded-full bg-gold-primary/20 text-gold-light text-[11px] font-semibold">
                      Looking for: {lookingFor.toUpperCase()}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-dark-elevated text-text-secondary text-[11px]">
                      {roomType === 'private' ? 'Private Room' : 'Shared Room'}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-dark-elevated text-text-secondary text-[11px]">
                      {cleanliness}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-dark-elevated text-text-secondary text-[11px]">
                      {personalityType}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between pt-6 border-t border-dark-border/50">
              {step > 1 ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={handleBack}
                  icon={<ChevronLeft className="w-4 h-4" />}
                >
                  Back
                </Button>
              ) : (
                <div />
              )}

              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={handleNext}
                icon={step === totalSteps ? <Check className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                iconPosition="right"
              >
                {step === totalSteps ? 'Complete Setup' : 'Continue'}
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;
