import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';
import type { User } from '../types';

interface UserStore {
  user: User | null;
  isOnboarded: boolean;
  hasSession: boolean;
  isLoading: boolean;
  initAuth: () => void;
  setUser: (user: User) => Promise<void>;
  updateUser: (partial: Partial<User>) => Promise<void>;
  setOnboarded: (value: boolean) => Promise<void>;
  loadFromStorage: () => Promise<void>;
  reset: () => Promise<void>;
}

const USER_KEY = 'wasis_user';
const ONBOARDED_KEY = 'wasis_onboarded';

export const useUserStore = create<UserStore>((set, get) => ({
  user: null,
  isOnboarded: false,
  hasSession: false,
  isLoading: true,

  initAuth: () => {
    supabase.auth.onAuthStateChange(async (event, session) => {
      set({ hasSession: !!session });
      if (session) {
        await get().loadFromStorage();
      } else {
        set({ user: null, isOnboarded: false });
      }
    });
  },

  setUser: async (user) => {
    let finalUser = { ...user };
    
    // Attempt to silently map physical ID onto Local user footprint securely bypassing locks
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        if (!finalUser.id) finalUser.id = session.user.id;
        
        const { error } = await supabase
          .from('users')
          .upsert({
            id: session.user.id,
            email: session.user.email,
          name: user.name,
          gender: user.gender,
          age: user.age,
          height: user.height,
          weight: user.weight,
          activity_level: user.activity_level,
          goal: user.goal,
          preferences: user.dietary_preferences,
          calorie_target: user.daily_calorie_target,
          protein_target: user.protein_target,
          carbs_target: user.carbs_target,
          fat_target: user.fat_target,
          updated_at: new Date().toISOString(),
        });
        if (error) console.error('Supabase Sync Error:', error.message);
      }
    } catch(e) {
      console.warn('Network sync intercept handled:', e);
    }
    
    set({ user: finalUser });
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(finalUser));
  },

  updateUser: async (partial) => {
    const current = get().user;
    if (!current) return;
    const updated = { ...current, ...partial };
    set({ user: updated });
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(updated));

    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      const dbUpdate: any = { updated_at: new Date().toISOString() };
      
      if (partial.name !== undefined) dbUpdate.name = partial.name;
      if (partial.gender !== undefined) dbUpdate.gender = partial.gender;
      if (partial.age !== undefined) dbUpdate.age = partial.age;
      if (partial.height !== undefined) dbUpdate.height = partial.height;
      if (partial.weight !== undefined) dbUpdate.weight = partial.weight;
      if (partial.activity_level !== undefined) dbUpdate.activity_level = partial.activity_level;
      if (partial.goal !== undefined) dbUpdate.goal = partial.goal;
      
      if (partial.daily_calorie_target !== undefined) dbUpdate.calorie_target = partial.daily_calorie_target;
      if (partial.dietary_preferences !== undefined) dbUpdate.preferences = partial.dietary_preferences;
      if (partial.protein_target !== undefined) dbUpdate.protein_target = partial.protein_target;
      if (partial.carbs_target !== undefined) dbUpdate.carbs_target = partial.carbs_target;
      if (partial.fat_target !== undefined) dbUpdate.fat_target = partial.fat_target;

      await supabase
        .from('users')
        .update(dbUpdate)
        .eq('id', session.user.id);
    }
  },

  setOnboarded: async (value) => {
    set({ isOnboarded: value });
    await AsyncStorage.setItem(ONBOARDED_KEY, JSON.stringify(value));
  },

  loadFromStorage: async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session) {
        set({ hasSession: true });
        const { data: profile } = await supabase
          .from('users')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (profile) {
          const user: User = {
            id: profile.id,
            email: session.user.email || profile.email,
            name: profile.name,
            gender: profile.gender,
            age: profile.age,
            height: profile.height,
            weight: profile.weight,
            activity_level: profile.activity_level,
            goal: profile.goal,
            dietary_preferences: profile.preferences || [],
            daily_calorie_target: profile.calorie_target,
            protein_target: profile.protein_target,
            carbs_target: profile.carbs_target,
            fat_target: profile.fat_target,
            streak: 0,
          };
          set({ user, isOnboarded: true, isLoading: false });
          await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
          await AsyncStorage.setItem(ONBOARDED_KEY, JSON.stringify(true));
          return;
        } else {
          set({ user: null, isOnboarded: false, isLoading: false });
          return;
        }
      }

      const [userRaw, onboardedRaw] = await Promise.all([
        AsyncStorage.getItem(USER_KEY),
        AsyncStorage.getItem(ONBOARDED_KEY),
      ]);
      set({
        user: userRaw ? JSON.parse(userRaw) : null,
        isOnboarded: onboardedRaw ? JSON.parse(onboardedRaw) : false,
        hasSession: false,
        isLoading: false,
      });
    } catch (e) {
      console.error('loadFromStorage error:', e);
      set({ isLoading: false });
    }
  },

  reset: async () => {
    await Promise.all([
      AsyncStorage.removeItem(USER_KEY),
      AsyncStorage.removeItem(ONBOARDED_KEY),
    ]);
    await supabase.auth.signOut();
    set({ user: null, isOnboarded: false, hasSession: false });
  },
}));
