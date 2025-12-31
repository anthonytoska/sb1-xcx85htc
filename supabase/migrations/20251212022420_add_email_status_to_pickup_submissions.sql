/*
  # Add Email Status Tracking

  1. Changes
    - Add `email_sent` column to `pickup_submissions` table
      - Boolean field to track if confirmation emails were sent
      - Defaults to false
      - Not nullable
    - Add `email_error` column to `pickup_submissions` table
      - Text field to store error messages if email sending failed
      - Nullable
    - Add index on email_sent for easier querying of failed emails

  2. Purpose
    - Track email delivery status for each pickup submission
    - Store error details for debugging and potential retry logic
    - Allow administrators to identify submissions where customers didn't receive confirmation
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'pickup_submissions' AND column_name = 'email_sent'
  ) THEN
    ALTER TABLE pickup_submissions ADD COLUMN email_sent boolean DEFAULT false NOT NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'pickup_submissions' AND column_name = 'email_error'
  ) THEN
    ALTER TABLE pickup_submissions ADD COLUMN email_error text;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_pickup_submissions_email_sent ON pickup_submissions(email_sent);