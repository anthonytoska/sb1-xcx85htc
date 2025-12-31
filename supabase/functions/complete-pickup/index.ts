import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface CompletePickupRequest {
  pickupId: string;
  adminKey: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { pickupId, adminKey }: CompletePickupRequest = await req.json();

    if (adminKey !== 'password') {
      return new Response(
        JSON.stringify({ success: false, error: 'Unauthorized' }),
        {
          status: 401,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { data: pickup, error: pickupError } = await supabase
      .from('pickup_submissions')
      .select('*')
      .eq('id', pickupId)
      .single();

    if (pickupError || !pickup) {
      return new Response(
        JSON.stringify({ success: false, error: 'Pickup not found' }),
        {
          status: 404,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    const { error: updateError } = await supabase
      .from('pickup_submissions')
      .update({
        pickup_completed: true,
        completed_at: new Date().toISOString(),
      })
      .eq('id', pickupId);

    if (updateError) {
      throw updateError;
    }

    if (pickup.user_id) {
      const bagCount = pickup.bag_count.includes('+') ? 20 : parseInt(pickup.bag_count.split('-')[0]);
      const estimatedItems = bagCount * 15;
      const estimatedLbs = bagCount * 10;

      const { data: currentProfile } = await supabase
        .from('user_profiles')
        .select('total_pickups, total_bags_donated, total_items_rescued, total_lbs_diverted')
        .eq('id', pickup.user_id)
        .single();

      if (currentProfile) {
        await supabase
          .from('user_profiles')
          .update({
            total_pickups: currentProfile.total_pickups + 1,
            total_bags_donated: currentProfile.total_bags_donated + bagCount,
            total_items_rescued: currentProfile.total_items_rescued + estimatedItems,
            total_lbs_diverted: currentProfile.total_lbs_diverted + estimatedLbs,
          })
          .eq('id', pickup.user_id);
      }
    }

    const { data: referrals } = await supabase
      .from('referrals')
      .select('*')
      .eq('referee_email', pickup.email.toLowerCase())
      .in('status', ['pending', 'pickup_scheduled']);

    if (referrals && referrals.length > 0) {
      for (const referral of referrals) {
        await supabase
          .from('referrals')
          .update({
            status: 'completed',
            pickup_submission_id: pickupId,
            updated_at: new Date().toISOString(),
          })
          .eq('id', referral.id);

        console.log(`$${referral.reward_amount} reward earned by user ${referral.referrer_user_id} for completed referral`);
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Pickup marked as completed and statistics updated',
        pickup: pickup
      }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    console.error('Error completing pickup:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
});