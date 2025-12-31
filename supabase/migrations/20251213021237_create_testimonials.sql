/*
  # Create Testimonials Table

  1. New Tables
    - `testimonials`
      - `id` (uuid, primary key) - Unique identifier
      - `customer_name` (text) - Name of customer
      - `location` (text, nullable) - City/area of customer
      - `testimonial_text` (text) - The testimonial content
      - `rating` (integer) - Star rating (1-5)
      - `is_featured` (boolean) - Show on home page
      - `is_approved` (boolean) - Admin approval status
      - `display_order` (integer) - Sort order
      - `created_at` (timestamptz) - Creation timestamp

  2. Security
    - Enable RLS on `testimonials` table
    - Public can view approved testimonials
    - Admins can manage all testimonials

  3. Initial Data
    - Seed with sample testimonials
*/

CREATE TABLE IF NOT EXISTS testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  location text,
  testimonial_text text NOT NULL,
  rating integer DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  is_featured boolean DEFAULT false,
  is_approved boolean DEFAULT true,
  display_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view approved testimonials"
  ON testimonials
  FOR SELECT
  USING (is_approved = true);

CREATE POLICY "Authenticated users can view all testimonials"
  ON testimonials
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert testimonials"
  ON testimonials
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update testimonials"
  ON testimonials
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete testimonials"
  ON testimonials
  FOR DELETE
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_testimonials_featured ON testimonials(is_featured);
CREATE INDEX IF NOT EXISTS idx_testimonials_approved ON testimonials(is_approved);

INSERT INTO testimonials (customer_name, location, testimonial_text, rating, is_featured, display_order) VALUES
('Sarah M.', 'Chicago, IL', 'Amazing service! The pickup was so easy and convenient. Love that my old clothes are being rescued instead of going to a landfill.', 5, true, 1),
('Michael P.', 'Schaumburg, IL', 'Been using Clothing Rescue for over a year now. The drivers are always friendly and on time. Great way to declutter and help the environment!', 5, true, 2),
('Jennifer L.', 'Streamwood, IL', 'The EZ Drop location is perfect for when I need to drop off items immediately. Open 24/7 and always clean. Highly recommend!', 5, true, 3),
('Robert K.', 'Elgin, IL', 'Finally a service that takes everything! No more worrying about whether items are "good enough" to donate. They rescue it all.', 5, false, 4),
('Amanda T.', 'Bartlett, IL', 'Love the referral program! Got credits for referring friends and they love the service too. Win-win!', 5, false, 5)
ON CONFLICT DO NOTHING;