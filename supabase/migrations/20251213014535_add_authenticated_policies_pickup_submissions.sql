/*
  # Add authenticated user policies for pickup_submissions

  1. Changes
    - Add SELECT policy for authenticated users to view their own pickups by user_id or email
    - Add UPDATE policy for authenticated users to update their own pickups
  
  2. Security
    - Authenticated users can only read pickups that match their user_id OR their email
    - Authenticated users can only update pickups that match their user_id OR their email
*/

-- Allow authenticated users to read their own submissions by user_id or email
CREATE POLICY "Authenticated users can read own submissions"
  ON pickup_submissions
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = user_id OR 
    auth.jwt()->>'email' = email
  );

-- Allow authenticated users to update their own submissions
CREATE POLICY "Authenticated users can update own submissions"
  ON pickup_submissions
  FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = user_id OR 
    auth.jwt()->>'email' = email
  )
  WITH CHECK (
    auth.uid() = user_id OR 
    auth.jwt()->>'email' = email
  );