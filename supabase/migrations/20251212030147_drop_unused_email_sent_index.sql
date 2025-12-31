/*
  # Drop Unused Index

  1. Changes
    - Drop `idx_pickup_submissions_email_sent` index on `pickup_submissions` table
  
  2. Reason
    - Index is not being used by any queries
    - Removing unused indexes improves write performance and reduces storage overhead
*/

DROP INDEX IF EXISTS idx_pickup_submissions_email_sent;