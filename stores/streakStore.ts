import { create } from 'zustand';
import { supabase } from '../lib/supabase';

// Helper to get YYYY-MM-DD string strictly matching local timezone day
const getLocalDateString = (d = new Date()) => {
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; 
};

// Returns diff in whole days mapping purely the date string
const getDaysDifference = (fromStr: string, toStr: string) => {
  const from = new Date(fromStr + 'T00:00:00');
  const to = new Date(toStr + 'T00:00:00');
  const diffTime = Math.abs(to.getTime() - from.getTime());
  return Math.floor(diffTime / (1000 * 60 * 60 * 24));
};

const getStartOfWeek = (d = new Date()) => {
  const date = new Date(d);
  const day = date.getDay() || 7;  
  if (day !== 1) 
    date.setHours(-24 * (day - 1));
  return getLocalDateString(date);
};

export interface StreakState {
  currentStreak: number;
  longestStreak: number;
  lastLoggedDate: string | null;
  shieldUsedThisWeek: boolean;
  shieldResetDate: string | null;
  badges: string[];
  isLoading: boolean;
  
  loadStreak: () => Promise<void>;
  checkAndUpdateStreak: () => Promise<void>;
}

const BADGE_MILESTONES = [
  { days: 3, badge: 'Mulai Konsisten 🌱' },
  { days: 7, badge: 'Seminggu Penuh ⚡' },
  { days: 30, badge: 'Dedicated 🔥' },
];

export const useStreakStore = create<StreakState>((set, get) => ({
  currentStreak: 0,
  longestStreak: 0,
  lastLoggedDate: null,
  shieldUsedThisWeek: false,
  shieldResetDate: null,
  badges: [],
  isLoading: true,

  loadStreak: async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('users')
        .select('current_streak, longest_streak, last_logged_date, shield_used_this_week, shield_reset_date, badges')
        .eq('id', user.id)
        .single();
        
      if (data) {
        set({
          currentStreak: data.current_streak || 0,
          longestStreak: data.longest_streak || 0,
          lastLoggedDate: data.last_logged_date,
          shieldUsedThisWeek: data.shield_used_this_week || false,
          shieldResetDate: data.shield_reset_date,
          badges: data.badges || [],
          isLoading: false
        });
      }
    } catch (e) {
      console.error('[StreakStore] Error loading streak:', e);
      set({ isLoading: false });
    }
  },

  checkAndUpdateStreak: async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const state = get();
      const today = getLocalDateString();
      const currentWeekStart = getStartOfWeek();

      let current = state.currentStreak || 0;
      let longest = state.longestStreak || 0;
      let shieldUsed = state.shieldUsedThisWeek || false;
      let shieldResetDate = state.shieldResetDate;
      let lastLoggedDate = state.lastLoggedDate;
      const currentBadges = [...(state.badges || [])];

      // Reset shield if it's a new week
      if (shieldResetDate !== currentWeekStart) {
        shieldUsed = false;
        shieldResetDate = currentWeekStart;
      }

      if (!lastLoggedDate) {
        // First time logging ever
        current = 1;
        lastLoggedDate = today;
      } else {
        const daysDiff = getDaysDifference(lastLoggedDate, today);
        
        if (daysDiff === 0) {
          // Already logged today, skip operation
          return;
        } else if (daysDiff === 1) {
          // Normal sequential log
          current += 1;
          lastLoggedDate = today;
        } else if (daysDiff === 2 && !shieldUsed && current > 0) {
          // Missed 1 day but shield is available
          current += 1;
          shieldUsed = true;
          lastLoggedDate = today;
        } else {
          // Missed 2+ days OR missed 1 day with no shield
          current = 1;
          lastLoggedDate = today;
        }
      }

      // Update longest streak
      if (current > longest) {
        longest = current;
      }

      // Check milestones
      for (const milestone of BADGE_MILESTONES) {
        if (current >= milestone.days && !currentBadges.includes(milestone.badge)) {
          currentBadges.push(milestone.badge);
        }
      }

      const updatePayload = {
        current_streak: current,
        longest_streak: longest,
        last_logged_date: lastLoggedDate,
        shield_used_this_week: shieldUsed,
        shield_reset_date: shieldResetDate,
        badges: currentBadges
      };

      // Push to Supabase immediately
      await supabase.from('users').update(updatePayload).eq('id', user.id);

      // Mutate local state
      set({
        currentStreak: current,
        longestStreak: longest,
        lastLoggedDate: lastLoggedDate,
        shieldUsedThisWeek: shieldUsed,
        shieldResetDate: shieldResetDate,
        badges: currentBadges
      });

    } catch (e) {
      console.error('[StreakStore] Failed updating streak:', e);
    }
  }
}));
