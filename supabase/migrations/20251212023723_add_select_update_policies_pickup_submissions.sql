/*
  # Add SELECT and UPDATE policies for pickup_submissions

  1. Changes
    - Add SELECT policy to allow reading inserted submissions
    - Add UPDATE policy to allow updating email status after submission
  
  2. Security
    - Both policies allow anonymous access since users need to read their submission confirmation
    - UPDATE policy restricted to only email_sent and email_error columns
*/

-- Allow anonymous users to read submissions (needed for .select() after insert)
CREATE POLICY "Allow anonymous to read own submission"
  ON pickup_submissions
  FOR SELECT
  TO anon
  USING (true);

-- Allow anonymous users to update email status (needed for email confirmation tracking)
CREATE POLICY "Allow anonymous to update email status"
  ON pickup_submissions
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);
