/*
  # Create Zip Code Pickup Date Mapping Table

  1. New Tables
    - `zipcode_pickups`
      - `id` (uuid, primary key)
      - `zip_code` (text, unique) - 5-digit zip code
      - `pickup_day` (text) - Day of week (Monday, Tuesday, Wednesday, etc.)
      - `created_at` (timestamp)

  2. Seed Data
    - 60103, 60107 -> Monday
    - 60564 -> Tuesday  
    - 60099 -> Wednesday

  3. Security
    - This is read-only public data, so RLS not needed for this use case
*/

CREATE TABLE IF NOT EXISTS zipcode_pickups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  zip_code text UNIQUE NOT NULL,
  pickup_day text NOT NULL,
  created_at timestamptz DEFAULT now()
);

INSERT INTO zipcode_pickups (zip_code, pickup_day) VALUES
  ('60103', 'Monday'),
  ('60107', 'Monday'),
  ('60564', 'Tuesday'),
  ('60099', 'Wednesday')
ON CONFLICT (zip_code) DO NOTHING;