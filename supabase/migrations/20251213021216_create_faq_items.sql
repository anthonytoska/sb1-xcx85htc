/*
  # Create FAQ Items Table

  1. New Tables
    - `faq_items`
      - `id` (uuid, primary key) - Unique identifier
      - `question` (text) - FAQ question
      - `answer` (text) - FAQ answer
      - `category` (text) - Category for organization
      - `display_order` (integer) - Sort order
      - `is_active` (boolean) - Published status
      - `created_at` (timestamptz) - Creation timestamp

  2. Security
    - Enable RLS on `faq_items` table
    - Add policy for public read access to active FAQs
    - Add policy for authenticated admins to manage FAQs

  3. Initial Data
    - Seed with common questions based on clothingrescue.com
*/

CREATE TABLE IF NOT EXISTS faq_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  answer text NOT NULL,
  category text NOT NULL,
  display_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE faq_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active FAQ items"
  ON faq_items
  FOR SELECT
  USING (is_active = true);

CREATE POLICY "Authenticated users can view all FAQ items"
  ON faq_items
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert FAQ items"
  ON faq_items
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update FAQ items"
  ON faq_items
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete FAQ items"
  ON faq_items
  FOR DELETE
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_faq_items_category ON faq_items(category);
CREATE INDEX IF NOT EXISTS idx_faq_items_order ON faq_items(display_order);

INSERT INTO faq_items (question, answer, category, display_order) VALUES
('What items do you accept?', 'We accept clothing, shoes, toys, games, books, household items, kitchen items, linens, bags, backpacks, accessories, and small electronics. Items can be in any condition - we rescue everything!', 'Accepted Items', 1),
('What items do you NOT accept?', 'We cannot accept furniture, mattresses, televisions, computer monitors, or rugs. These items require special handling and recycling processes we do not currently offer.', 'Accepted Items', 2),
('How do EZ Drop centers work?', 'Our EZ Drop centers are self-service drop-off locations available 24/7. Simply bring your items in bags or boxes and place them in the designated bins. No appointment needed!', 'Drop-Off Centers', 3),
('Do I need to be home for pickup?', 'No! Simply leave your clearly marked bags outside your door on your scheduled pickup day. Our drivers will collect them - you don''t need to be home.', 'Pickup Service', 4),
('Are you a nonprofit? Can I get a tax deduction?', 'Clothing Rescue Project is a for-profit company, not a nonprofit or 501(c)(3) organization. We cannot provide tax deduction receipts. However, we are committed to combating textile waste and keeping clothes out of landfills.', 'Company Information', 5),
('Do you offer fundraising opportunities?', 'While we are not a professional fundraiser, we do run a monthly Give Back Program where we donate to local organizations chosen by community vote. We''re committed to giving back to the communities we serve.', 'Company Information', 6),
('What areas do you service?', 'We currently service select ZIP codes. Enter your ZIP code on our Schedule Pickup page to see if we serve your area. If not, you can still drop off items at our EZ Drop locations!', 'Pickup Service', 7),
('How do I schedule a pickup?', 'Visit our Schedule Pickup page, enter your ZIP code to check availability, select your pickup day, tell us how many bags you have, and provide your address. You''ll receive a confirmation email with all the details.', 'Pickup Service', 8)
ON CONFLICT DO NOTHING;