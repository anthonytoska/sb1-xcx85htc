/*
  # Fix Referrals Table Unique Constraint

  1. Changes
    - Drop the unique constraint on referral_code in referrals table
    - The referral_code should not be unique because multiple referees can use the same code
    - Only the combination of referrer_id and referee_email should be unique
  
  2. Security
    - Maintains existing RLS policies
*/

-- Drop the unique constraint on referral_code if it exists
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'referrals_referral_code_key'
  ) THEN
    ALTER TABLE referrals DROP CONSTRAINT referrals_referral_code_key;
  END IF;
END $$;

-- Add a unique constraint on the combination of referrer_id and referee_email
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'referrals_referrer_referee_unique'
  ) THEN
    ALTER TABLE referrals ADD CONSTRAINT referrals_referrer_referee_unique UNIQUE (referrer_id, referee_email);
  END IF;
END $$;