import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface PickupData {
  name: string;
  email: string;
  phone: string;
  streetAddress: string;
  city: string;
  state: string;
  zipCode: string;
  pickupDate: string;
  bagCount: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const pickupData: PickupData = await req.json();

    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

    if (!RESEND_API_KEY) {
      console.error("RESEND_API_KEY environment variable is not configured");
      return new Response(
        JSON.stringify({
          success: false,
          error: "Email service not configured. Please set up Resend API key.",
          emailSent: false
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

    const fullAddress = `${pickupData.streetAddress}, ${pickupData.city}, ${pickupData.state} ${pickupData.zipCode}`;

    const adminEmailBody = `
      <h2>New Clothing Pickup Request</h2>
      <p><strong>Name:</strong> ${pickupData.name}</p>
      <p><strong>Email:</strong> ${pickupData.email}</p>
      <p><strong>Phone:</strong> ${pickupData.phone}</p>
      <p><strong>Address:</strong> ${fullAddress}</p>
      <p><strong>Pickup Date:</strong> ${pickupData.pickupDate}</p>
      <p><strong>Number of Bags:</strong> ${pickupData.bagCount}</p>
    `;

    const customerEmailBody = `
      <h2>Thank You for Your Clothing Donation!</h2>
      <p>Dear ${pickupData.name},</p>
      <p>Thank you for scheduling a pickup with ClothingRescue. Your donation makes a real difference in our community.</p>
      <h3>Pickup Details:</h3>
      <p><strong>Date:</strong> ${pickupData.pickupDate}</p>
      <p><strong>Address:</strong> ${fullAddress}</p>
      <p><strong>Number of Bags:</strong> ${pickupData.bagCount}</p>

      <div style="background-color: #DBEAFE; border: 3px solid #3B82F6; border-radius: 8px; padding: 16px; margin: 20px 0;">
        <p style="margin: 0; font-size: 16px; line-height: 1.5;">
          <strong style="font-size: 18px; color: #1E40AF;">⏰ IMPORTANT PICKUP INSTRUCTIONS:</strong>
        </p>
        <p style="margin: 10px 0 0 0; font-size: 16px; line-height: 1.5; color: #1E3A8A;">
          <strong>You will receive an SMS with an ETA the morning of your pickup.</strong>
        </p>
        <p style="margin: 10px 0 0 0; font-size: 16px; line-height: 1.5; color: #1E3A8A;">
          <strong>Please have all bags outside by your porch or driveway by 8:00 AM.</strong>
        </p>
      </div>

      <p><strong>Thank you for helping us give clothes a second life!</strong></p>
      <p>- The ClothingRescue Team</p>
    `;

    console.log("Sending emails via Resend API...");

    const [adminEmailResponse, customerEmailResponse] = await Promise.all([
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${RESEND_API_KEY}`,
        },
        body: JSON.stringify({
          from: "ClothingRescue <noreply@ezpickup.org>",
          to: ["anthonytoska@gmail.com"],
          subject: "New Pickup Request",
          html: adminEmailBody,
        }),
      }),
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${RESEND_API_KEY}`,
        },
        body: JSON.stringify({
          from: "ClothingRescue <noreply@ezpickup.org>",
          to: [pickupData.email],
          subject: "Your Pickup is Scheduled!",
          html: customerEmailBody,
        }),
      }),
    ]);

    console.log("Admin email status:", adminEmailResponse.status);
    console.log("Customer email status:", customerEmailResponse.status);

    const adminResult = await adminEmailResponse.json();
    const customerResult = await customerEmailResponse.json();

    console.log("Admin email response:", JSON.stringify(adminResult));
    console.log("Customer email response:", JSON.stringify(customerResult));

    const adminSuccess = adminEmailResponse.ok && !adminResult.error;
    const customerSuccess = customerEmailResponse.ok && !customerResult.error;

    if (!adminSuccess || !customerSuccess) {
      console.error("Email sending partially failed");
      console.error("Admin success:", adminSuccess);
      console.error("Customer success:", customerSuccess);

      return new Response(
        JSON.stringify({
          success: true,
          message: "Pickup scheduled but email notification may have failed",
          emailSent: adminSuccess && customerSuccess,
          partialSuccess: adminSuccess || customerSuccess,
          details: {
            adminEmail: adminSuccess ? "sent" : (adminResult.message || "failed"),
            customerEmail: customerSuccess ? "sent" : (customerResult.message || "failed")
          }
        }),
        {
          status: 200,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    console.log("Emails sent successfully");
    return new Response(
      JSON.stringify({
        success: true,
        message: "Emails sent successfully",
        emailSent: true
      }),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("Error sending emails:", error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || "Unknown error occurred",
        emailSent: false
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
});
