/*
  # Add Cashout Tracking to Referrals

  1. Changes
    - Add `cashout_request_id` column to `referrals` table to track which cashout request each referral is associated with
    - Add index on `cashout_request_id` for faster lookups
    - This prevents users from cashing out the same referral multiple times

  2. Migration Strategy
    - Safely add the column with IF NOT EXISTS check
    - Set up foreign key constraint to cashout_requests table
    - Add index for query performance
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'referrals' AND column_name = 'cashout_request_id'
  ) THEN
    ALTER TABLE referrals ADD COLUMN cashout_request_id uuid REFERENCES cashout_requests(id) ON DELETE SET NULL;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_referrals_cashout_request_id ON referrals(cashout_request_id);