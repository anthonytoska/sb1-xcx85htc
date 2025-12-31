/*
  # Add Separate Address Fields to Pickup Submissions

  1. Changes
    - Add `street_address` (text) - Street address line
    - Add `city` (text) - City name
    - Add `state` (text) - State abbreviation (e.g., IL)
    - Keep existing `address` field for backward compatibility
    
  2. Notes
    - New submissions will use the separate fields
    - Old address field remains for historical data
    - State will default to 'IL' for Illinois (Chicago metro area)
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'pickup_submissions' AND column_name = 'street_address'
  ) THEN
    ALTER TABLE pickup_submissions ADD COLUMN street_address text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'pickup_submissions' AND column_name = 'city'
  ) THEN
    ALTER TABLE pickup_submissions ADD COLUMN city text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'pickup_submissions' AND column_name = 'state'
  ) THEN
    ALTER TABLE pickup_submissions ADD COLUMN state text DEFAULT 'IL';
  END IF;
END $$;
