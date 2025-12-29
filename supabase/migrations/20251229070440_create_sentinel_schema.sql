/*
  # Sentinel Mental Health Monitoring System - Database Schema

  ## Overview
  Creates the complete database schema for the Sentinel mental health monitoring application,
  including user profiles, mental health assessments, chat sessions, voice recordings, and activity tracking.

  ## New Tables

  ### 1. `profiles`
  Extends auth.users with additional user information
  - `id` (uuid, primary key, references auth.users)
  - `full_name` (text)
  - `email` (text)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)
  - `onboarding_completed` (boolean)

  ### 2. `risk_assessments`
  Stores mental health risk assessment scores and trends
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `risk_score` (integer, 0-100)
  - `voice_analysis_score` (integer)
  - `text_pattern_score` (integer)
  - `social_engagement_score` (integer)
  - `assessment_date` (timestamptz)
  - `notes` (text)
  - `created_at` (timestamptz)

  ### 3. `chat_sessions`
  Tracks user chat interactions for mental health monitoring
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `session_start` (timestamptz)
  - `session_end` (timestamptz)
  - `message_count` (integer)
  - `sentiment_score` (integer)
  - `created_at` (timestamptz)

  ### 4. `chat_messages`
  Stores individual chat messages
  - `id` (uuid, primary key)
  - `session_id` (uuid, references chat_sessions)
  - `user_id` (uuid, references profiles)
  - `message` (text)
  - `is_user` (boolean)
  - `sentiment` (text)
  - `created_at` (timestamptz)

  ### 5. `voice_recordings`
  Tracks voice check-in sessions
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `duration` (integer, in seconds)
  - `analysis_score` (integer)
  - `emotional_state` (text)
  - `recorded_at` (timestamptz)
  - `created_at` (timestamptz)

  ### 6. `user_activities`
  Logs user activities for tracking engagement
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `activity_type` (text)
  - `description` (text)
  - `metadata` (jsonb)
  - `created_at` (timestamptz)

  ## Security
  - Row Level Security (RLS) enabled on all tables
  - Users can only access their own data
  - Authenticated users only policies
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  onboarding_completed boolean DEFAULT false
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE TABLE IF NOT EXISTS risk_assessments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  risk_score integer NOT NULL CHECK (risk_score >= 0 AND risk_score <= 100),
  voice_analysis_score integer CHECK (voice_analysis_score >= 0 AND voice_analysis_score <= 100),
  text_pattern_score integer CHECK (text_pattern_score >= 0 AND text_pattern_score <= 100),
  social_engagement_score integer CHECK (social_engagement_score >= 0 AND social_engagement_score <= 100),
  assessment_date timestamptz DEFAULT now(),
  notes text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE risk_assessments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own risk assessments"
  ON risk_assessments FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own risk assessments"
  ON risk_assessments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS chat_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  session_start timestamptz DEFAULT now(),
  session_end timestamptz,
  message_count integer DEFAULT 0,
  sentiment_score integer,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE chat_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own chat sessions"
  ON chat_sessions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own chat sessions"
  ON chat_sessions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own chat sessions"
  ON chat_sessions FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid REFERENCES chat_sessions(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  message text NOT NULL,
  is_user boolean DEFAULT true,
  sentiment text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own chat messages"
  ON chat_messages FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own chat messages"
  ON chat_messages FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS voice_recordings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  duration integer NOT NULL DEFAULT 0,
  analysis_score integer CHECK (analysis_score >= 0 AND analysis_score <= 100),
  emotional_state text,
  recorded_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE voice_recordings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own voice recordings"
  ON voice_recordings FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own voice recordings"
  ON voice_recordings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS user_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  activity_type text NOT NULL,
  description text NOT NULL,
  metadata jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE user_activities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own activities"
  ON user_activities FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own activities"
  ON user_activities FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_risk_assessments_user_id ON risk_assessments(user_id);
CREATE INDEX IF NOT EXISTS idx_risk_assessments_date ON risk_assessments(assessment_date DESC);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_user_id ON chat_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_session_id ON chat_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_voice_recordings_user_id ON voice_recordings(user_id);
CREATE INDEX IF NOT EXISTS idx_user_activities_user_id ON user_activities(user_id);
CREATE INDEX IF NOT EXISTS idx_user_activities_created ON user_activities(created_at DESC);
