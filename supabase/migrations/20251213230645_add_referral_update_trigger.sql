/*
  # Add Automatic Referral Tracking Trigger

  1. Changes
    - Create a function to automatically update referrals when pickups are submitted
    - Create a trigger that runs after pickup_submissions INSERT
    - The trigger will:
      - Find matching referral by code and email
      - Update the referral with pickup_submission_id
      - Change status to 'pickup_completed'
      - Set referee_user_id if available

  2. Notes
    - This ensures referrals are automatically tracked when someone schedules a pickup
    - Works even if the frontend update fails
    - Handles both authenticated and anonymous pickups
*/

-- Create function to update referral when pickup is submitted
CREATE OR REPLACE FUNCTION update_referral_on_pickup()
RETURNS TRIGGER AS $$
BEGIN
  -- Only process if there's a referral code
  IF NEW.referred_by IS NOT NULL AND NEW.referred_by != '' THEN
    -- Update the referral record
    UPDATE referrals
    SET 
      pickup_submission_id = NEW.id,
      status = 'pickup_completed',
      referee_user_id = NEW.user_id,
      updated_at = now()
    WHERE 
      referral_code = NEW.referred_by
      AND referee_email = NEW.email
      AND status IN ('pending', 'signed_up')
      AND pickup_submission_id IS NULL;
    
    -- Update successful_referrals count if a referral was updated
    IF FOUND THEN
      UPDATE user_referral_codes
      SET 
        successful_referrals = successful_referrals + 1,
        updated_at = now()
      WHERE referral_code = NEW.referred_by;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger that fires after insert on pickup_submissions
DROP TRIGGER IF EXISTS trigger_update_referral_on_pickup ON pickup_submissions;
CREATE TRIGGER trigger_update_referral_on_pickup
  AFTER INSERT ON pickup_submissions
  FOR EACH ROW
  EXECUTE FUNCTION update_referral_on_pickup();
