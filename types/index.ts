export interface User {
  id: string;
  email?: string;
  name: string;
  gender: 'male' | 'female';
  age: number;
  height: number;
  weight: number;
  activity_level?: string;
  goal: 'lose' | 'maintain' | 'gain';
  dietary_preferences: string[];
  daily_calorie_target: number;
  protein_target?: number;
  carbs_target?: number;
  fat_target?: number;
  streak: number;
}

export interface FoodEntry {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  portion: number;
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  image_url?: string;
  created_at: string;
}
