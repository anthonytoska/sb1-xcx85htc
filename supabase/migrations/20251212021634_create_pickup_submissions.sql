/*
  # Create Pickup Submissions Table

  1. New Tables
    - `pickup_submissions`
      - `id` (uuid, primary key)
      - `zip_code` (text) - 5-digit zip code
      - `pickup_date` (text) - Formatted pickup date
      - `name` (text) - Customer name
      - `email` (text) - Customer email
      - `phone` (text) - Customer phone number
      - `address` (text) - Pickup address
      - `bag_count` (text) - Number of bags
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on table
    - Allow anonymous inserts (for form submission)
    - No read access needed (admin only via dashboard)
*/

CREATE TABLE IF NOT EXISTS pickup_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  zip_code text NOT NULL,
  pickup_date text NOT NULL,
  name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  address text NOT NULL,
  bag_count text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE pickup_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow anonymous inserts"
  ON pickup_submissions
  FOR INSERT
  TO anon
  WITH CHECK (true);