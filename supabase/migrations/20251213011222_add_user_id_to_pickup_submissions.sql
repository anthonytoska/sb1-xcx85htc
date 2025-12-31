/*
  # Add User ID to Pickup Submissions

  1. Changes
    - Add `user_id` column to `pickup_submissions` table (optional, nullable)
    - Add foreign key constraint to `auth.users`
    - Add index for faster queries
    - Add `referred_by` column to track referrals

  2. Security
    - Update RLS policies to allow users to view their own submissions
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'pickup_submissions' AND column_name = 'user_id'
  ) THEN
    ALTER TABLE pickup_submissions ADD COLUMN user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'pickup_submissions' AND column_name = 'referred_by'
  ) THEN
    ALTER TABLE pickup_submissions ADD COLUMN referred_by uuid REFERENCES auth.users(id) ON DELETE SET NULL;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'pickup_submissions' AND column_name = 'pickup_completed'
  ) THEN
    ALTER TABLE pickup_submissions ADD COLUMN pickup_completed boolean DEFAULT false;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'pickup_submissions' AND column_name = 'completed_at'
  ) THEN
    ALTER TABLE pickup_submissions ADD COLUMN completed_at timestamptz;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_pickup_submissions_user_id ON pickup_submissions(user_id);
CREATE INDEX IF NOT EXISTS idx_pickup_submissions_referred_by ON pickup_submissions(referred_by);

CREATE POLICY "Users can view own pickups"
  ON pickup_submissions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view pickups they referred"
  ON pickup_submissions FOR SELECT
  TO authenticated
  USING (auth.uid() = referred_by AND pickup_completed = true);