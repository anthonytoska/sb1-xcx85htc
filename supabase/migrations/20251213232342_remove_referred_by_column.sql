/*
  # Remove referred_by column from pickup_submissions

  1. Changes
    - Drop the policy that depends on `referred_by` column
    - Remove the `referred_by` column from `pickup_submissions` table as we now use email-based referral matching instead of referral codes
*/

DROP POLICY IF EXISTS "Users can view completed referred pickups" ON pickup_submissions;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'pickup_submissions' AND column_name = 'referred_by'
  ) THEN
    ALTER TABLE pickup_submissions DROP COLUMN referred_by;
  END IF;
END $$;