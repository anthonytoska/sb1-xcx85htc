# Referral System Guide

The referral system is now fully functional! Here's how it works:

## How the Referral System Works

### For Users (Referrers)

1. **Get Your Referral Code**
   - Sign up or log in to your account
   - Navigate to the "Referrals" page from your dashboard
   - Your unique referral code is displayed (e.g., "A1B2C3D4")
   - You can copy your referral link or send invitations directly by email

2. **Share Your Referral**
   - **Option 1: Send by Email** - Enter your friend's email on the Referrals page
   - **Option 2: Share Link** - Copy your referral link (e.g., `https://yoursite.com?ref=A1B2C3D4`)
   - **Option 3: Share Code** - Give your friend the code to enter during signup

3. **Earn Rewards**
   - When your friend signs up using your code: Status becomes "Signed Up"
   - When they complete their first pickup: Status becomes "Pickup Completed"
   - Reward is automatically issued: You earn $5 in Amazon gift cards
   - Track all your referrals and earnings on the Referrals page

### For New Users (Referees)

1. **Sign Up with a Referral Code**
   - Click a referral link (e.g., `?ref=A1B2C3D4`) or enter a code during signup
   - Create your account normally
   - The system automatically tracks the referral

2. **Complete Your First Pickup**
   - Schedule and complete a pickup
   - Your referrer earns a $5 reward automatically

### For Admins

1. **Mark Pickups as Complete**
   - Go to `/admin` in your browser
   - Enter password: `password`
   - Pickups with referrals show a "Referred" badge
   - When you mark a pickup as complete, the referral reward is automatically issued

2. **How Automatic Rewards Work**
   - When you click "Mark Complete" on a pickup:
     - The pickup is marked as completed
     - User's statistics are updated (total pickups, bags, items, lbs)
     - If the pickup has a referrer, the referral status changes to "reward_issued"
     - The referrer's rewards_earned increases by $5
     - The referrer's successful_referrals count increases by 1

## Technical Details

### Database Tables

**user_referral_codes**
- Each user gets a unique 8-character referral code on signup
- Tracks total_referrals, successful_referrals, and rewards_earned

**referrals**
- Tracks each referral relationship
- Status progression: pending → signed_up → reward_issued
- Links referrer, referee email, referee user_id, and pickup_submission_id

**pickup_submissions**
- Has user_id (who scheduled it) and referred_by (who referred them)
- Used to trigger reward issuance when completed

### Referral Flow

1. **User sends referral email** or **friend clicks referral link**
   - If sent by email: Creates a referral record with status "pending"
   - If direct link: No record yet

2. **Friend signs up with referral code**
   - If referral record exists: Updates it with referee_user_id and status "signed_up"
   - If no record exists: Creates new referral record with status "signed_up"
   - Increments referrer's total_referrals count

3. **Friend schedules a pickup**
   - Pickup is saved with referred_by field set to referrer's user_id
   - Links the pickup to the referral

4. **Admin marks pickup as complete**
   - Pickup completion triggers the complete-pickup edge function
   - Function checks if pickup has referred_by field
   - If yes, updates referral status to "reward_issued"
   - Sets reward_issued = true and reward_issued_at timestamp
   - Increments referrer's successful_referrals and rewards_earned by $5

### Edge Functions

**send-referral-email**
- Sends referral invitation email to friends
- Creates a referral record with status "pending"

**complete-pickup**
- Marks pickups as complete
- Updates user statistics
- Automatically issues referral rewards

## Reward Information

- **Reward Amount:** $5 per completed referral
- **Reward Type:** Amazon gift card (to be manually distributed)
- **Trigger:** When a referred user completes their first pickup
- **Tracking:** All rewards are tracked in the user_referral_codes table

## Viewing Referral Stats

Users can see on their Referrals page:
- Total referrals sent
- Number of completed pickups (successful referrals)
- Total earnings ($5 per successful referral)
- List of all referrals with their current status
- Individual referral status (pending, signed up, pickup completed, reward issued)

## Notes

- Multiple people can use the same referral code
- A person can only be referred once (unique constraint on referrer + referee email)
- Referrals work even if the friend signs up without being sent an email first
- Rewards are issued automatically when pickups are marked complete by admin
- The system tracks everything in the database for easy auditing
