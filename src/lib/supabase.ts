import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  created_at: string;
  updated_at: string;
  onboarding_completed: boolean;
}

export interface RiskAssessment {
  id: string;
  user_id: string;
  risk_score: number;
  voice_analysis_score: number | null;
  text_pattern_score: number | null;
  social_engagement_score: number | null;
  assessment_date: string;
  notes: string | null;
  created_at: string;
}

export interface ChatSession {
  id: string;
  user_id: string;
  session_start: string;
  session_end: string | null;
  message_count: number;
  sentiment_score: number | null;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  session_id: string;
  user_id: string;
  message: string;
  is_user: boolean;
  sentiment: string | null;
  created_at: string;
}

export interface VoiceRecording {
  id: string;
  user_id: string;
  duration: number;
  analysis_score: number | null;
  emotional_state: string | null;
  recorded_at: string;
  created_at: string;
}

export interface UserActivity {
  id: string;
  user_id: string;
  activity_type: string;
  description: string;
  metadata: Record<string, unknown> | null;
  created_at: string;
}
