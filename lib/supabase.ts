import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// TEMPORARY: Hardcoded for testing (move back to env later)
const supabaseUrl = 'https://ixngwksgxfadaflveamq.supabase.co';
const supabaseAnonKey = 'sb_publishable_ua2T-zK44U7NnIZV3SdldQ_2tGqUr-X';

console.log('[Supabase] URL:', supabaseUrl);
console.log('[Supabase] Connecting...');

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: Platform.OS === 'web' ? undefined : AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

console.log('[Supabase] Client created successfully');
