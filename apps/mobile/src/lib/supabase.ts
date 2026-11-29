import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';

const url = (Constants.expoConfig?.extra as Record<string, string> | undefined)?.SUPABASE_URL ?? process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const key = (Constants.expoConfig?.extra as Record<string, string> | undefined)?.SUPABASE_ANON_KEY ?? process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

if (!url || !key) {
  // Ne jamais embarquer de secret : valeurs injectees via EAS / variables d'environnement.
  console.warn('SUPABASE_URL / SUPABASE_ANON_KEY manquants pour l app mobile.');
}

export const supabase = createClient(url || 'https://placeholder.supabase.co', key || 'public-anon-key');
