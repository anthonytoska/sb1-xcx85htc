/*
  # Create User Referral Codes Table

  1. New Tables
    - `user_referral_codes`
      - `user_id` (uuid, primary key, references auth.users)
      - `referral_code` (text, unique) - user's personal referral code
      - `total_referrals` (integer, default 0)
      - `successful_referrals` (integer, default 0) - pickups completed
      - `rewards_earned` (integer, default 0) - total $ earned
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS
    - Users can view own referral code
    - Users can insert/update own referral code
*/

CREATE TABLE IF NOT EXISTS user_referral_codes (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  referral_code text UNIQUE NOT NULL,
  total_referrals integer DEFAULT 0,
  successful_referrals integer DEFAULT 0,
  rewards_earned integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE user_referral_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own referral code"
  ON user_referral_codes FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own referral code"
  ON user_referral_codes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own referral code"
  ON user_referral_codes FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Anyone can view referral codes by code"
  ON user_referral_codes FOR SELECT
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_user_referral_codes_code ON user_referral_codes(referral_code);