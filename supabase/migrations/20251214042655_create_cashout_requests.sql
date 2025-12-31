/*
  # Create Cashout Requests Table

  1. New Tables
    - `cashout_requests`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `amount` (numeric) - Total amount being cashed out
      - `referral_count` (integer) - Number of completed referrals included
      - `status` (text) - Status: pending, processing, completed, failed
      - `requested_at` (timestamptz) - When the cashout was requested
      - `processed_at` (timestamptz) - When the gift card was sent
      - `email` (text) - User's email for sending the gift card
      - `notes` (text) - Admin notes
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  2. Security
    - Enable RLS on `cashout_requests` table
    - Add policies for users to view their own requests
    - Add policies for users to create their own requests
    - Add policies for admins to manage all requests
  
  3. Indexes
    - Index on user_id for fast lookups
    - Index on status for admin filtering
*/

CREATE TABLE IF NOT EXISTS cashout_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  amount numeric NOT NULL DEFAULT 0,
  referral_count integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending',
  requested_at timestamptz DEFAULT now(),
  processed_at timestamptz,
  email text NOT NULL,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT cashout_requests_status_check CHECK (status IN ('pending', 'processing', 'completed', 'failed'))
);

ALTER TABLE cashout_requests ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_cashout_requests_user_id ON cashout_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_cashout_requests_status ON cashout_requests(status);

CREATE POLICY "Users can view own cashout requests"
  ON cashout_requests
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own cashout requests"
  ON cashout_requests
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all cashout requests"
  ON cashout_requests
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

CREATE POLICY "Admins can update cashout requests"
  ON cashout_requests
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );
