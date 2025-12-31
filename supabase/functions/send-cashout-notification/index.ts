import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface CashoutNotificationRequest {
  userName: string;
  userEmail: string;
  amount: number;
  referralCount: number;
  cashoutId: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { userName, userEmail, amount, referralCount, cashoutId }: CashoutNotificationRequest = await req.json();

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

    const adminEmail = "anthonytoska19@gmail.com";

    const emailBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #DC2626;">🎁 New Cashout Request</h2>

        <p>A user has requested to cash out their referral rewards.</p>

        <div style="background-color: #FEF2F2; border-left: 4px solid #DC2626; padding: 16px; margin: 20px 0;">
          <h3 style="margin-top: 0; color: #991B1B;">Cashout Details</h3>
          <p style="margin: 8px 0;"><strong>Name:</strong> ${userName}</p>
          <p style="margin: 8px 0;"><strong>Email:</strong> ${userEmail}</p>
          <p style="margin: 8px 0;"><strong>Amount:</strong> $${amount}</p>
          <p style="margin: 8px 0;"><strong>Referrals:</strong> ${referralCount} completed</p>
          <p style="margin: 8px 0;"><strong>Cashout ID:</strong> ${cashoutId}</p>
        </div>

        <div style="background-color: #FEF3C7; border-left: 4px solid #F59E0B; padding: 12px; margin: 20px 0;">
          <p style="margin: 0;"><strong>Action Required:</strong> Purchase a $${amount} Amazon gift card and send it to <strong>${userEmail}</strong> within 24 hours.</p>
        </div>

        <p style="color: #6B7280; font-size: 14px; margin-top: 30px; padding-top: 20px; border-top: 1px solid #E5E7EB;">
          This is an automated notification from EZ Pickup.<br>
          Cashout requested at: ${new Date().toLocaleString()}
        </p>
      </div>
    `;

    console.log('Sending cashout notification for:', userEmail);
    console.log('Cashout amount:', amount);

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "EZ Pickup <noreply@ezpickup.org>",
        to: [adminEmail],
        subject: `New Cashout Request: $${amount} for ${userName}`,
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

    console.log('Cashout notification sent successfully');

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Cashout notification sent successfully',
      }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    console.error('Error sending cashout notification:', error);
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