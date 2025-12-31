/*
  # Add Admin Support
  
  1. Changes
    - Add `is_admin` column to user_profiles to mark admin users
    - Add policy to allow admins to view all pickup submissions
    - Add policy to allow admins to update all pickup submissions
  
  2. Security
    - Admins can view and update all pickups
    - Regular users continue to see only their own pickups
  
  3. Notes
    - To make a user an admin, run: UPDATE user_profiles SET is_admin = true WHERE email = 'admin@example.com';
*/

-- Add is_admin column to user_profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'is_admin'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN is_admin boolean DEFAULT false;
  END IF;
END $$;

-- Create admin policy for reading all pickups
CREATE POLICY "Admins can view all submissions"
  ON pickup_submissions
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

-- Create admin policy for updating all pickups
CREATE POLICY "Admins can update all submissions"
  ON pickup_submissions
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

CREATE INDEX IF NOT EXISTS idx_user_profiles_is_admin ON user_profiles(is_admin) WHERE is_admin = true;