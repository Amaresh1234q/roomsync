import type { Profile, LifestyleHabits } from '@/types';

export interface CompatibilityResult {
  score: number; // 0 to 100
  matchLevel: 'Exceptional' | 'Strong' | 'Good' | 'Moderate';
  highlights: string[];
  breakdown: {
    locationScore: number;
    budgetScore: number;
    lifestyleScore: number;
    habitsScore: number;
    interestsScore: number;
    roomTypeScore: number;
  };
}

/**
 * Computes a weighted 0-100% compatibility score between the user and a candidate roommate.
 */
export function calculateCompatibility(
  currentUser: {
    profile?: Partial<Profile> | null;
    lifestyle?: Partial<LifestyleHabits> | null;
    interests?: string[];
  },
  candidate: {
    profile: Partial<Profile>;
    lifestyle?: Partial<LifestyleHabits> | null;
    interests?: string[];
  }
): CompatibilityResult {
  let locationScore = 0;
  let budgetScore = 0;
  let lifestyleScore = 0;
  let habitsScore = 0;
  let interestsScore = 0;
  let roomTypeScore = 0;
  const highlights: string[] = [];

  const userProf = currentUser.profile || {};
  const userLife = currentUser.lifestyle || {};
  const userInterests = currentUser.interests || [];

  const candProf = candidate.profile || {};
  const candLife = candidate.lifestyle || {};
  const candInterests = candidate.interests || [];

  // 1. Location (Max 20 pts)
  if (userProf.current_city && candProf.current_city) {
    if (userProf.current_city.toLowerCase() === candProf.current_city.toLowerCase()) {
      locationScore += 12;
      highlights.push(`Both in ${candProf.current_city}`);
    }
  } else {
    locationScore += 10;
  }

  if (
    userProf.preferred_accommodation_location &&
    candProf.preferred_accommodation_location &&
    userProf.preferred_accommodation_location.toLowerCase() === candProf.preferred_accommodation_location.toLowerCase()
  ) {
    locationScore += 8;
    highlights.push(`Same target area (${candProf.preferred_accommodation_location})`);
  } else {
    locationScore += 4;
  }

  // 2. Budget (Max 15 pts)
  const userBudget = userProf.monthly_rent_budget || 14000;
  const candBudget = candProf.monthly_rent_budget || 14000;
  const budgetDiff = Math.abs(userBudget - candBudget);

  if (budgetDiff <= 2500) {
    budgetScore = 15;
    highlights.push('Aligned rent budget');
  } else if (budgetDiff <= 5000) {
    budgetScore = 10;
  } else if (budgetDiff <= 8000) {
    budgetScore = 6;
  } else {
    budgetScore = 2;
  }

  // 3. Lifestyle & Routine (Max 20 pts)
  if (userLife.cleanliness && candLife.cleanliness) {
    if (userLife.cleanliness === candLife.cleanliness) {
      lifestyleScore += 8;
      highlights.push('Matched cleanliness standards');
    } else {
      lifestyleScore += 4;
    }
  } else {
    lifestyleScore += 5;
  }

  if (userLife.food_habits && candLife.food_habits) {
    if (userLife.food_habits === candLife.food_habits) {
      lifestyleScore += 6;
      highlights.push(`Both ${candLife.food_habits.replace('_', ' ')}`);
    } else {
      lifestyleScore += 3;
    }
  } else {
    lifestyleScore += 3;
  }

  if (userLife.sleep_time && candLife.sleep_time) {
    if (userLife.sleep_time === candLife.sleep_time) {
      lifestyleScore += 6;
      highlights.push('Compatible sleep schedules');
    } else {
      lifestyleScore += 3;
    }
  } else {
    lifestyleScore += 3;
  }

  // 4. Habits & Smoking (Max 15 pts)
  if (userLife.smoking && candLife.smoking) {
    if (userLife.smoking === 'no' && candLife.smoking === 'no') {
      habitsScore += 10;
      highlights.push('Both non-smokers');
    } else if (userLife.smoking === candLife.smoking) {
      habitsScore += 8;
    } else {
      habitsScore += 2;
    }
  } else {
    habitsScore += 7;
  }

  if (userLife.drinking && candLife.drinking) {
    if (userLife.drinking === candLife.drinking) {
      habitsScore += 5;
    } else {
      habitsScore += 3;
    }
  } else {
    habitsScore += 3;
  }

  // 5. Shared Interests (Max 15 pts)
  if (userInterests.length > 0 && candInterests.length > 0) {
    const common = userInterests.filter((item) =>
      candInterests.some((c) => c.toLowerCase() === item.toLowerCase())
    );
    if (common.length >= 3) {
      interestsScore = 15;
      highlights.push(`Shared hobbies: ${common.slice(0, 2).join(', ')}`);
    } else if (common.length >= 1) {
      interestsScore = 10;
      highlights.push(`Shared hobby: ${common[0]}`);
    } else {
      interestsScore = 5;
    }
  } else {
    interestsScore = 10;
  }

  // 6. Room Type (Max 15 pts)
  if (userProf.preferred_room_type && candProf.preferred_room_type) {
    if (userProf.preferred_room_type === candProf.preferred_room_type) {
      roomTypeScore = 15;
      highlights.push(`Both looking for ${candProf.preferred_room_type} room`);
    } else {
      roomTypeScore = 5;
    }
  } else {
    roomTypeScore = 10;
  }

  const rawTotal =
    locationScore + budgetScore + lifestyleScore + habitsScore + interestsScore + roomTypeScore;
  const finalScore = Math.min(99, Math.max(55, Math.round(rawTotal)));

  let matchLevel: CompatibilityResult['matchLevel'] = 'Good';
  if (finalScore >= 92) matchLevel = 'Exceptional';
  else if (finalScore >= 82) matchLevel = 'Strong';
  else if (finalScore >= 70) matchLevel = 'Good';
  else matchLevel = 'Moderate';

  return {
    score: finalScore,
    matchLevel,
    highlights: highlights.slice(0, 4),
    breakdown: {
      locationScore,
      budgetScore,
      lifestyleScore,
      habitsScore,
      interestsScore,
      roomTypeScore,
    },
  };
}
