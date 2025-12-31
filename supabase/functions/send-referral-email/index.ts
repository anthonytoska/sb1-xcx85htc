import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface ReferralEmailRequest {
  referralId: string;
  referrerName: string;
  referrerEmail: string;
  refereeEmail: string;
  referralCode: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { referralId, referrerName, referrerEmail, refereeEmail, referralCode }: ReferralEmailRequest = await req.json();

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

    const referralLink = `${req.headers.get('origin') || 'https://yourapp.com'}?ref=${referralCode}`;

    const emailBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563EB;">You've Been Invited to ClothingRescue!</h2>

        <p>Hi there!</p>

        <p><strong>${referrerName}</strong> (${referrerEmail}) thought you might be interested in ClothingRescue - a convenient clothing donation pickup service that makes giving back easy.</p>

        <div style="background-color: #F0F9FF; border-left: 4px solid #2563EB; padding: 16px; margin: 20px 0;">
          <p style="margin: 0; font-size: 16px;">
            <strong>🎁 Special Offer:</strong> When you complete your first pickup, ${referrerName} will receive a $5 Amazon gift card as a thank you for spreading the word!
          </p>
        </div>

        <div style="text-align: center; margin: 30px 0;">
          <a href="${referralLink}" style="background-color: #2563EB; color: white; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-size: 16px; font-weight: bold; display: inline-block;">Schedule Your Free Pickup</a>
        </div>

        <h3 style="color: #1E40AF;">How it works:</h3>
        <ol style="line-height: 1.8;">
          <li>Click the button above to get started</li>
          <li>Enter your zip code to check availability</li>
          <li>Schedule your free pickup at your convenience</li>
          <li>We'll collect your donations from your doorstep!</li>
        </ol>

        <p>Schedule your first pickup and help reduce waste while giving back to the community!</p>

        <p style="color: #6B7280; font-size: 14px; margin-top: 30px; padding-top: 20px; border-top: 1px solid #E5E7EB;">
          Questions? Just reply to this email.<br>
          Best regards,<br>
          The ClothingRescue Team
        </p>
      </div>
    `;

    console.log('Sending referral email to:', refereeEmail);
    console.log('Referral ID:', referralId);

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "ClothingRescue <noreply@ezpickup.org>",
        to: [refereeEmail],
        subject: `${referrerName} invited you to try ClothingRescue!`,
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

    console.log('Referral email sent successfully');

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Referral email sent successfully',
        referralLink
      }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    console.error('Error sending referral email:', error);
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
