/*
  # Fix referred_by Column Type and Policies

  1. Changes
    - Drop the incorrect "Users can view pickups they referred" policy
    - Drop the foreign key constraint on pickup_submissions.referred_by
    - Change referred_by column from uuid to text to store referral codes
    - Add a new correct policy for viewing referred pickups

  2. Notes
    - The referred_by field now stores referral codes (e.g., "ABC123")
    - Users can view pickups they referred by checking the referrals table
*/

-- Drop the problematic policy that depends on referred_by being a uuid
DROP POLICY IF EXISTS "Users can view pickups they referred" ON pickup_submissions;

-- Drop the foreign key constraint
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'pickup_submissions_referred_by_fkey'
    AND table_name = 'pickup_submissions'
  ) THEN
    ALTER TABLE pickup_submissions DROP CONSTRAINT pickup_submissions_referred_by_fkey;
  END IF;
END $$;

-- Change the column type from uuid to text
ALTER TABLE pickup_submissions 
  ALTER COLUMN referred_by TYPE text USING referred_by::text;

-- Add an index for faster lookups
CREATE INDEX IF NOT EXISTS idx_pickup_submissions_referred_by ON pickup_submissions(referred_by);

-- Create a new correct policy for viewing referred pickups
-- Users can see completed pickups where they are the referrer (by checking the referral code)
CREATE POLICY "Users can view completed referred pickups"
  ON pickup_submissions FOR SELECT
  TO authenticated
  USING (
    pickup_completed = true 
    AND EXISTS (
      SELECT 1 FROM user_referral_codes urc
      WHERE urc.user_id = auth.uid()
      AND urc.referral_code = pickup_submissions.referred_by
    )
  );
