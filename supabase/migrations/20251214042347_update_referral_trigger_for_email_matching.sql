/*
  # Update Referral Trigger for Email-Based Matching

  1. Changes
    - Update the trigger function to use email matching instead of referral codes
    - Set status to 'pickup_scheduled' when a pickup is submitted
    - Status changes: pending → pickup_scheduled → completed
  
  2. How It Works
    - When someone schedules a pickup, check if their email matches any pending referrals
    - If found, update the referral to 'pickup_scheduled' status and link the pickup
    - When admin completes the pickup, status changes to 'completed'
*/

-- Drop old trigger first
DROP TRIGGER IF EXISTS trigger_update_referral_on_pickup ON pickup_submissions;

-- Update the function to use email matching
CREATE OR REPLACE FUNCTION update_referral_on_pickup()
RETURNS TRIGGER AS $$
BEGIN
  -- Find and update referrals matching the email
  UPDATE referrals
  SET 
    pickup_submission_id = NEW.id,
    status = 'pickup_scheduled',
    updated_at = now()
  WHERE 
    referee_email = NEW.email
    AND status = 'pending'
    AND pickup_submission_id IS NULL;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recreate trigger
CREATE TRIGGER trigger_update_referral_on_pickup
  AFTER INSERT ON pickup_submissions
  FOR EACH ROW
  EXECUTE FUNCTION update_referral_on_pickup();
