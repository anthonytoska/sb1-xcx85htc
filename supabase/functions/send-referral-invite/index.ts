import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface ReferralInviteRequest {
  referrerEmail: string;
  refereeEmail: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { referrerEmail, refereeEmail }: ReferralInviteRequest = await req.json();

    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

    if (!RESEND_API_KEY) {
      console.error("RESEND_API_KEY environment variable is not configured");
      return new Response(
        JSON.stringify({
          success: false,
          error: "Email service not configured. Please set up Resend API key.",
        }),
        {
          status: 500,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    const appUrl = req.headers.get('origin') || Deno.env.get('APP_URL') || 'https://ezpickup.org';

    const emailBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563EB;">You've Been Invited to EZ Pickup!</h2>

        <p>Hi there!</p>

        <p><strong>${referrerEmail}</strong> thought you might be interested in EZ Pickup - a convenient clothing donation pickup service that makes giving back easy.</p>

        <div style="background-color: #F0F9FF; border-left: 4px solid #2563EB; padding: 16px; margin: 20px 0;">
          <p style="margin: 0; font-size: 16px;">
            <strong>🎁 Special Offer:</strong> When you complete your first pickup, your friend will receive a $5 Amazon gift card as a thank you for spreading the word!
          </p>
        </div>

        <div style="text-align: center; margin: 30px 0;">
          <a href="${appUrl}" style="background-color: #2563EB; color: white; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-size: 16px; font-weight: bold; display: inline-block;">Schedule Your Free Pickup</a>
        </div>

        <h3 style="color: #1E40AF;">How it works:</h3>
        <ol style="line-height: 1.8;">
          <li>Click the button above to get started</li>
          <li>Enter your zip code to check availability</li>
          <li>Schedule your free pickup at your convenience</li>
          <li>Use this email address (${refereeEmail}) when scheduling</li>
          <li>We'll collect your donations from your doorstep!</li>
        </ol>

        <p style="background-color: #FEF3C7; border-left: 4px solid #F59E0B; padding: 12px; margin: 20px 0;">
          <strong>Important:</strong> Make sure to use <strong>${refereeEmail}</strong> when scheduling your pickup so your friend gets their reward!
        </p>

        <p>Schedule your first pickup and help reduce waste while giving back to the community!</p>

        <p style="color: #6B7280; font-size: 14px; margin-top: 30px; padding-top: 20px; border-top: 1px solid #E5E7EB;">
          Questions? Visit our website for more information.<br>
          Best regards,<br>
          The EZ Pickup Team
        </p>
      </div>
    `;

    console.log('Sending referral invite to:', refereeEmail);
    console.log('From referrer:', referrerEmail);

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "EZ Pickup <noreply@ezpickup.org>",
        to: [refereeEmail],
        subject: `You've been invited to try EZ Pickup!`,
        html: emailBody,
      }),
    });

    console.log("Email status:", emailResponse.status);
    const emailResult = await emailResponse.json();
    console.log("Email response:", JSON.stringify(emailResult));

    const emailSuccess = emailResponse.ok && !emailResult.error;

    if (!emailSuccess) {
      console.error("Email sending failed:", emailResult.message || "Unknown error");
      return new Response(
        JSON.stringify({
          success: false,
          error: emailResult.message || "Failed to send email",
        }),
        {
          status: 500,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    console.log('Referral invite sent successfully');

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Referral invite sent successfully',
      }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    console.error('Error sending referral invite:', error);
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