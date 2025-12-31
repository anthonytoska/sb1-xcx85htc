/*
  # Enable RLS on zipcode_pickups table

  1. Changes
    - Enable Row Level Security on `zipcode_pickups` table
    - Add SELECT policy to allow public read access
  
  2. Security
    - RLS is now enabled to follow security best practices
    - Public SELECT access granted since this is read-only reference data
    - No INSERT, UPDATE, or DELETE policies needed (admin manages via SQL)
*/

ALTER TABLE zipcode_pickups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to zip code mappings"
  ON zipcode_pickups
  FOR SELECT
  TO anon, authenticated
  USING (true);