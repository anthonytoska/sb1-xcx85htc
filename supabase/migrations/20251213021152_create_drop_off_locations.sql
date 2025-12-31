/*
  # Create Drop-Off Locations Table

  1. New Tables
    - `drop_off_locations`
      - `id` (uuid, primary key) - Unique identifier
      - `name` (text) - Location name
      - `address` (text) - Street address
      - `address_line_2` (text, nullable) - Suite/unit number
      - `city` (text) - City name
      - `state` (text) - State abbreviation
      - `zip_code` (text) - ZIP code
      - `phone` (text, nullable) - Contact phone
      - `hours_monday_friday` (text, nullable) - Weekday hours
      - `hours_saturday` (text, nullable) - Saturday hours
      - `hours_sunday` (text, nullable) - Sunday hours
      - `special_notes` (text, nullable) - Additional information
      - `latitude` (decimal, nullable) - GPS latitude
      - `longitude` (decimal, nullable) - GPS longitude
      - `is_active` (boolean) - Location active status
      - `created_at` (timestamptz) - Creation timestamp

  2. Security
    - Enable RLS on `drop_off_locations` table
    - Add policy for public read access to active locations
    - Add policy for authenticated admins to manage locations

  3. Initial Data
    - Add Streamwood, IL location
*/

CREATE TABLE IF NOT EXISTS drop_off_locations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  address text NOT NULL,
  address_line_2 text,
  city text NOT NULL,
  state text NOT NULL,
  zip_code text NOT NULL,
  phone text,
  hours_monday_friday text,
  hours_saturday text,
  hours_sunday text,
  special_notes text,
  latitude decimal(10, 8),
  longitude decimal(11, 8),
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE drop_off_locations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active drop-off locations"
  ON drop_off_locations
  FOR SELECT
  USING (is_active = true);

CREATE POLICY "Authenticated users can view all drop-off locations"
  ON drop_off_locations
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert drop-off locations"
  ON drop_off_locations
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update drop-off locations"
  ON drop_off_locations
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete drop-off locations"
  ON drop_off_locations
  FOR DELETE
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_drop_off_locations_zip ON drop_off_locations(zip_code);
CREATE INDEX IF NOT EXISTS idx_drop_off_locations_active ON drop_off_locations(is_active);

INSERT INTO drop_off_locations (name, address, city, state, zip_code, phone, hours_monday_friday, hours_saturday, hours_sunday, special_notes, latitude, longitude)
VALUES (
  'EZ Drop Streamwood',
  '233 E Irving Park Rd',
  'Streamwood',
  'IL',
  '60107',
  '(844) 222-2291',
  '24/7 Self-Service',
  '24/7 Self-Service',
  '24/7 Self-Service',
  'Self-service drop-off available 24/7. Place items in designated bins.',
  42.0256,
  -88.1784
)
ON CONFLICT DO NOTHING;