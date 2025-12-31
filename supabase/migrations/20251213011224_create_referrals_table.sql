/*
  # Create Referrals Table

  1. New Tables
    - `referrals`
      - `id` (uuid, primary key)
      - `referrer_id` (uuid, references auth.users) - person who sent the referral
      - `referral_code` (text, unique) - unique code for each user
      - `referee_email` (text) - email of person being referred
      - `referee_user_id` (uuid, references auth.users) - set when referee signs up
      - `pickup_submission_id` (uuid, references pickup_submissions) - set when referee completes pickup
      - `status` (text) - 'pending', 'signed_up', 'pickup_completed', 'reward_issued'
      - `reward_issued` (boolean, default false)
      - `reward_issued_at` (timestamptz)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `referrals` table
    - Add policy for users to view their own referrals
    - Add policy for users to insert referrals
*/

CREATE TABLE IF NOT EXISTS referrals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  referral_code text UNIQUE NOT NULL,
  referee_email text NOT NULL,
  referee_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  pickup_submission_id uuid REFERENCES pickup_submissions(id) ON DELETE SET NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'signed_up', 'pickup_completed', 'reward_issued')),
  reward_issued boolean DEFAULT false,
  reward_issued_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own referrals"
  ON referrals FOR SELECT
  TO authenticated
  USING (auth.uid() = referrer_id);

CREATE POLICY "Users can insert own referrals"
  ON referrals FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = referrer_id);

CREATE POLICY "Users can update own referrals"
  ON referrals FOR UPDATE
  TO authenticated
  USING (auth.uid() = referrer_id)
  WITH CHECK (auth.uid() = referrer_id);

CREATE INDEX IF NOT EXISTS idx_referrals_referrer_id ON referrals(referrer_id);
CREATE INDEX IF NOT EXISTS idx_referrals_referral_code ON referrals(referral_code);
CREATE INDEX IF NOT EXISTS idx_referrals_referee_email ON referrals(referee_email);
CREATE INDEX IF NOT EXISTS idx_referrals_status ON referrals(status);