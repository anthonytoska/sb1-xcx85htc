/*
  # Drop Outdated Referral Trigger

  1. Changes
    - Drop the trigger_update_referral_on_pickup trigger
    - Drop the update_referral_on_pickup() function
    
  2. Reason
    - The trigger references a 'referred_by' column that was removed
    - Referral tracking is now handled manually in the application code
    - The trigger was causing form submissions to fail
*/

-- Drop the trigger
DROP TRIGGER IF EXISTS trigger_update_referral_on_pickup ON pickup_submissions;

-- Drop the function
DROP FUNCTION IF EXISTS update_referral_on_pickup();
