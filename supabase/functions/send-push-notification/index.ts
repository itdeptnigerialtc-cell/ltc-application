import { createClient } from "npm:@supabase/supabase-js@2";
import * as webpush from "npm:web-push@4.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, apikey, content-type, x-webhook-secret",
  "Content-Type": "application/json",
};

function jsonResponse(
  body: Record<string, unknown>,
  status = 200,
): Response {
  return Response.json(body, {
    status,
    headers: corsHeaders,
  });
}

// Compare secrets without exposing which characters differ.
function secretsMatch(received: string, expected: string): boolean {
  const length = Math.max(received.length, expected.length);
  let difference = received.length ^ expected.length;

  for (let i = 0; i < length; i++) {
    difference |=
      (received.charCodeAt(i) || 0) ^
      (expected.charCodeAt(i) || 0);
  }

  return difference === 0;
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  try {
    // 1. Authenticate the webhook first.
    const webhookSecret = Deno.env.get("WEBHOOK_SECRET");

    if (!webhookSecret) {
      console.error("WEBHOOK_SECRET is missing.");

      return jsonResponse(
        { error: "Server configuration is incomplete." },
        500,
      );
    }

    const receivedSecret = req.headers.get("x-webhook-secret") ?? "";

    if (!secretsMatch(receivedSecret, webhookSecret)) {
      return jsonResponse({ error: "Unauthorized." }, 401);
    }

    // 2. Validate the remaining server configuration.
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const vapidPublicKey = Deno.env.get("VAPID_PUBLIC_KEY");
    const vapidPrivateKey = Deno.env.get("VAPID_PRIVATE_KEY");
    const vapidSubject = Deno.env.get("VAPID_SUBJECT");

    if (
      !supabaseUrl ||
      !serviceRoleKey ||
      !vapidPublicKey ||
      !vapidPrivateKey ||
      !vapidSubject
    ) {
      console.error(
        "One or more push notification environment variables are missing.",
      );

      return jsonResponse(
        { error: "Server configuration is incomplete." },
        500,
      );
    }

    // 3. Parse and validate the Database Webhook payload.
    const payload = await req.json();

    if (
      payload?.type !== "INSERT" ||
      payload?.schema !== "public" ||
      payload?.table !== "notifications" ||
      !payload?.record?.id ||
      !payload?.record?.user_id
    ) {
      return jsonResponse(
        { error: "Invalid notification webhook payload." },
        400,
      );
    }

    const notification = payload.record;

    if (
      typeof notification.title !== "string" ||
      typeof notification.body !== "string"
    ) {
      return jsonResponse(
        { error: "Invalid notification content." },
        400,
      );
    }

    // 4. Configure Web Push.
    webpush.setVapidDetails(
      vapidSubject,
      vapidPublicKey,
      vapidPrivateKey,
    );

    // 5. Create the server-side Supabase client.
    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    // 6. Retrieve only this user's push subscriptions.
    const { data: subscriptions, error: subscriptionError } =
      await supabase
        .from("push_subscriptions")
        .select("id, endpoint, p256dh, auth")
        .eq("user_id", notification.user_id);

    if (subscriptionError) {
      throw subscriptionError;
    }

    if (!subscriptions?.length) {
      return jsonResponse({
        message: "No push subscriptions for this user.",
        sent: 0,
        failed: 0,
        removed: 0,
      });
    }

    // 7. Prepare the push notification.
    const message = JSON.stringify({
      title: notification.title || "Nigeria LTC App",
      body: notification.body || "You have a new notification.",
      url: notification.target_url || "/candidate/dashboard",
      notificationId: notification.id,
    });

    let sent = 0;
    let failed = 0;
    let removed = 0;

    // 8. Send to every registered device.
    for (const item of subscriptions) {
      const subscription = {
        endpoint: item.endpoint,
        keys: {
          p256dh: item.p256dh,
          auth: item.auth,
        },
      };

      try {
        await webpush.sendNotification(subscription, message, {
          TTL: 3600,
        });

        sent++;
      } catch (error) {
        failed++;

        const statusCode =
          typeof error === "object" &&
          error !== null &&
          "statusCode" in error
            ? Number(error.statusCode)
            : 0;

        // Remove subscriptions that the push service confirms are expired.
        if (statusCode === 404 || statusCode === 410) {
          const { error: deleteError } = await supabase
            .from("push_subscriptions")
            .delete()
            .eq("id", item.id);

          if (deleteError) {
            console.error(
              "Could not remove expired push subscription:",
              deleteError,
            );
          } else {
            removed++;
          }
        } else {
          console.error(
            "Push delivery failed with status:",
            statusCode,
          );
        }
      }
    }

    // 9. Return delivery statistics.
    return jsonResponse({
      sent,
      failed,
      removed,
    });
  } catch (error) {
    console.error("Push notification processing failed:", error);

    return jsonResponse(
      { error: "Push notification processing failed." },
      500,
    );
  }
});
