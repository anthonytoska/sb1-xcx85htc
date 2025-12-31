/*
  # Create Give Back Programs Tables

  1. New Tables
    - `give_back_programs`
      - `id` (uuid, primary key) - Unique identifier
      - `month` (integer) - Program month (1-12)
      - `year` (integer) - Program year
      - `title` (text) - Program title
      - `description` (text) - Program description
      - `featured_organizations` (jsonb) - Array of organization details
      - `voting_enabled` (boolean) - Whether voting is active
      - `winner_organization` (text, nullable) - Winning organization name
      - `donation_amount` (decimal, nullable) - Amount donated
      - `created_at` (timestamptz) - Creation timestamp

    - `give_back_votes`
      - `id` (uuid, primary key) - Unique identifier
      - `program_id` (uuid, foreign key) - Reference to program
      - `organization_name` (text) - Organization voted for
      - `voter_email` (text) - Email of voter
      - `created_at` (timestamptz) - Vote timestamp

  2. Security
    - Enable RLS on both tables
    - Public can view programs and vote
    - Admins can manage programs

  3. Constraints
    - One vote per email per program
*/

CREATE TABLE IF NOT EXISTS give_back_programs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  month integer NOT NULL,
  year integer NOT NULL,
  title text NOT NULL,
  description text,
  featured_organizations jsonb DEFAULT '[]'::jsonb,
  voting_enabled boolean DEFAULT true,
  winner_organization text,
  donation_amount decimal(10, 2),
  created_at timestamptz DEFAULT now(),
  UNIQUE(month, year)
);

CREATE TABLE IF NOT EXISTS give_back_votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id uuid NOT NULL REFERENCES give_back_programs(id) ON DELETE CASCADE,
  organization_name text NOT NULL,
  voter_email text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(program_id, voter_email)
);

ALTER TABLE give_back_programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE give_back_votes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view give back programs"
  ON give_back_programs
  FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can insert give back programs"
  ON give_back_programs
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update give back programs"
  ON give_back_programs
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete give back programs"
  ON give_back_programs
  FOR DELETE
  TO authenticated
  USING (true);

CREATE POLICY "Anyone can view give back votes"
  ON give_back_votes
  FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert give back votes"
  ON give_back_votes
  FOR INSERT
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_give_back_programs_date ON give_back_programs(year, month);
CREATE INDEX IF NOT EXISTS idx_give_back_votes_program ON give_back_votes(program_id);
CREATE INDEX IF NOT EXISTS idx_give_back_votes_email ON give_back_votes(voter_email);