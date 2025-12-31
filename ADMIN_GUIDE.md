# Admin Guide - Referral System & Pickup Tracking

## Admin Access

1. Navigate to the homepage
2. Click the small "Admin" link next to the logo
3. Enter your admin key to perform operations

## Setting the Admin Key

The admin key is stored as an environment variable. You need to set `ADMIN_KEY` in your Supabase project secrets to a secure value.

## Completing Pickups

When a pickup is physically completed:

1. Go to the Admin page
2. Enter your admin key
3. Find the pickup you want to mark as completed
4. Click "Mark Complete"

This will automatically:
- Mark the pickup as completed
- Update user statistics (bags donated, items rescued, lbs diverted)
- Update referral status if the pickup was from a referred user
- Increment successful referrals count for the referrer

## How the Referral System Works

### 1. User Shares Referral
- User gets their unique 8-character code
- They can share via:
  - Email invitation (sends email automatically)
  - Copying their referral link
  - Sharing their code directly

### 2. Friend Signs Up
- Friend visits the site with referral code in URL (`?ref=ABC12345`)
- They sign up for an account
- Referral is automatically linked and status updated to "signed_up"

### 3. Friend Schedules Pickup
- Friend schedules a pickup (logged in)
- Pickup is automatically linked to their account
- Referral tracking includes the pickup ID

### 4. Pickup is Completed
- Admin marks the pickup as complete
- Referral status changes to "pickup_completed"
- Original referrer's successful referral count increases

### 5. Reward Issuance (Manual)
- Admin reviews completed referrals
- Issues $5 Amazon gift card to referrer
- Marks referral as "reward_issued" in database

## Database Tables

### user_profiles
Stores user account info and donation statistics

### pickup_submissions
All pickup requests with completion status

### referrals
Tracks each referral from invitation to completion

### user_referral_codes
Each user's unique referral code and their totals

## Edge Functions

### send-referral-email
Sends email invitations when users refer friends

### complete-pickup
Handles marking pickups complete and updating all related records

## Reward Tracking

To see who needs rewards issued:
```sql
SELECT * FROM referrals
WHERE status = 'pickup_completed'
AND reward_issued = false;
```

After issuing a reward:
```sql
UPDATE referrals
SET status = 'reward_issued',
    reward_issued = true,
    reward_issued_at = NOW()
WHERE id = 'referral-id';

UPDATE user_referral_codes
SET rewards_earned = rewards_earned + 5
WHERE user_id = 'referrer-user-id';
```
