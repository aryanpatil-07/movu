import { createClient } from "@supabase/supabase-js";

const getEnv = (key: string) => {
  // Try Vite's import.meta.env
  try {
    const meta = import.meta as any;
    if (meta && meta.env && meta.env[key]) {
      return meta.env[key];
    }
  } catch (e) {
    // Ignore error
  }

  // Try process.env (Node/Webpack/CRA)
  try {
    if (typeof process !== 'undefined' && process.env && process.env[key]) {
      return process.env[key];
    }
  } catch (e) {
    // Ignore error
  }

  return '';
};

// Use provided .env values as robust fallbacks for demo environment
const supabaseUrl = getEnv('VITE_SUPABASE_URL') || 'https://klnnfvavgirttkjvrglh.supabase.co';
const supabaseAnonKey = getEnv('VITE_SUPABASE_ANON_KEY') || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imtsbm5mdmF2Z2lydHRranZyZ2xoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkyODk4MjksImV4cCI6MjA4NDg2NTgyOX0.7MfjMG6rzmRxHJT2osF_jBkk9JUNFcI0BaosrjLNOXE';

export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey);

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey
);