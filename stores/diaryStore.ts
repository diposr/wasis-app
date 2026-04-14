import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';
import type { FoodEntry } from '../types';

interface DiaryStore {
  entries: FoodEntry[];
  isLoading: boolean;
  addEntry: (entry: FoodEntry) => Promise<void>;
  removeEntry: (id: string) => Promise<void>;
  loadFromStorage: () => Promise<void>;
  getTodayEntries: () => FoodEntry[];
  getEntriesByDate: (date: string) => FoodEntry[];
}

const DIARY_KEY = 'wasis_diary';

export const useDiaryStore = create<DiaryStore>((set, get) => ({
  entries: [],
  isLoading: true,

  addEntry: async (entry) => {
    const entries = [...get().entries, entry];
    set({ entries });
    await AsyncStorage.setItem(DIARY_KEY, JSON.stringify(entries));
  },

  removeEntry: async (id) => {
    const entries = get().entries.filter((e) => e.id !== id);
    set({ entries });
    await AsyncStorage.setItem(DIARY_KEY, JSON.stringify(entries));

    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      await supabase.from('meals').delete().eq('id', id);
    }
  },

  loadFromStorage: async () => {
    try {
      set({ isLoading: true });
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session) {
        // Fetch from cloud
        const { data: meals, error } = await supabase
          .from('meals')
          .select('*')
          .eq('user_id', session.user.id)
          .order('logged_at', { ascending: false });

        if (error) {
          console.error('Supabase Fetch Error:', error.message);
        }

        if (meals) {
          const cloudEntries: FoodEntry[] = meals.map(m => ({
            id: m.id,
            name: m.name,
            meal_type: m.meal_type as any,
            calories: m.calories,
            protein: m.protein,
            carbs: m.carbs,
            fat: m.fat,
            portion: Number(m.portion) || 0,
            image_url: m.image_url,
            created_at: m.logged_at,
          }));
          set({ entries: cloudEntries, isLoading: false });
          await AsyncStorage.setItem(DIARY_KEY, JSON.stringify(cloudEntries));
          return;
        }
      }

      // Local fallback
      const raw = await AsyncStorage.getItem(DIARY_KEY);
      set({
        entries: raw ? JSON.parse(raw) : [],
        isLoading: false,
      });
    } catch (e) {
      console.error('diary loadFromStorage error:', e);
      set({ isLoading: false });
    }
  },

  getTodayEntries: () => {
    const today = new Date().toISOString().split('T')[0];
    return get().entries.filter((e) => e.created_at.startsWith(today));
  },

  getEntriesByDate: (date: string) => {
    const targetDate = date.split('T')[0];
    return get().entries.filter((e) => e.created_at.startsWith(targetDate));
  },
}));
