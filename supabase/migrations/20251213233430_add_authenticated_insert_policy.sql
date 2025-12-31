/*
  # Add INSERT Policy for Authenticated Users

  1. Changes
    - Add INSERT policy allowing authenticated users to insert their own pickup submissions
    
  2. Reason
    - Currently only anonymous users can insert, blocking logged-in users from submitting pickups
    - This policy allows authenticated users to create pickup submissions
*/

-- Drop if exists first
DROP POLICY IF EXISTS "Authenticated users can insert pickups" ON pickup_submissions;

-- Add INSERT policy for authenticated users
CREATE POLICY "Authenticated users can insert pickups"
  ON pickup_submissions
  FOR INSERT
  TO authenticated
  WITH CHECK (true);
