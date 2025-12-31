/*
  # Update Referrals Table for Email-Based Matching

  1. Changes to `referrals` table
    - Drop referral_code column (not needed for email matching)
    - Drop referee_user_id column (matching by email only)
    - Rename referrer_id to referrer_user_id for clarity
    - Update status check constraint
    - Add reward_amount column
    - Update indexes
  
  2. Security
    - Update RLS policies for the new structure
*/

-- Drop old policies
DROP POLICY IF EXISTS "Users can insert their own referrals" ON referrals;
DROP POLICY IF EXISTS "Users can view their own referrals" ON referrals;
DROP POLICY IF EXISTS "Users can update own referral status" ON referrals;
DROP POLICY IF EXISTS "System can update referral status" ON referrals;

-- Drop old indexes
DROP INDEX IF EXISTS idx_referrals_referral_code;
DROP INDEX IF EXISTS idx_referrals_referee_email;

-- Drop old columns
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'referrals' AND column_name = 'referral_code'
  ) THEN
    ALTER TABLE referrals DROP COLUMN referral_code;
  END IF;
END $$;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'referrals' AND column_name = 'referee_user_id'
  ) THEN
    ALTER TABLE referrals DROP COLUMN referee_user_id;
  END IF;
END $$;

-- Rename referrer_id to referrer_user_id if needed
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'referrals' AND column_name = 'referrer_id'
  ) THEN
    ALTER TABLE referrals RENAME COLUMN referrer_id TO referrer_user_id;
  END IF;
END $$;

-- Add reward_amount if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'referrals' AND column_name = 'reward_amount'
  ) THEN
    ALTER TABLE referrals ADD COLUMN reward_amount numeric DEFAULT 5.00;
  END IF;
END $$;

-- Drop old status constraint and add new one
ALTER TABLE referrals DROP CONSTRAINT IF EXISTS referrals_status_check;
ALTER TABLE referrals ADD CONSTRAINT referrals_status_check 
  CHECK (status IN ('pending', 'pickup_scheduled', 'completed', 'rewarded'));

-- Create new indexes
CREATE INDEX IF NOT EXISTS idx_referrals_referee_email ON referrals(referee_email);
CREATE INDEX IF NOT EXISTS idx_referrals_referrer_user_id ON referrals(referrer_user_id);
CREATE INDEX IF NOT EXISTS idx_referrals_status ON referrals(status);

-- Create new policies
CREATE POLICY "Users can insert their own referrals"
  ON referrals
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = referrer_user_id);

CREATE POLICY "Users can view their own referrals"
  ON referrals
  FOR SELECT
  TO authenticated
  USING (auth.uid() = referrer_user_id);

CREATE POLICY "System can update referral status"
  ON referrals
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);