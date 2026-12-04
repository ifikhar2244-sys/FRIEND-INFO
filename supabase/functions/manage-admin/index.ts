// Friend Info: secure grant/revoke admin endpoint.
// Deploy as Supabase Edge Function: manage-admin
// Required function secret: SUPABASE_SERVICE_ROLE_KEY
// The service-role key stays ONLY in Supabase Edge Function secrets, never in the app.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const authHeader = req.headers.get("Authorization") || "";
  const jwt = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  if (!jwt) return json({ error: "Sign in again to continue." }, 401);

  const url = Deno.env.get("SUPABASE_URL")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const adminClient = createClient(url, serviceKey);

  const { data: userData, error: userError } = await adminClient.auth.getUser(jwt);
  if (userError || !userData.user) return json({ error: "Session is not valid." }, 401);

  // Require a recent authentication event. The app must re-check the password
  // with signInWithPassword immediately before invoking this function.
  const authTime = Number((userData.user as any).last_sign_in_at
    ? new Date((userData.user as any).last_sign_in_at).getTime() / 1000 : 0);
  if (!authTime || (Date.now() / 1000 - authTime) > 5 * 60) {
    return json({ error: "Security check expired. Confirm your password again." }, 403);
  }

  const { data: callerRole } = await adminClient
    .from("app_roles").select("role").eq("user_id", userData.user.id).maybeSingle();

  if (callerRole?.role !== "master_admin") {
    return json({ error: "Only the Master Admin can change administrator access." }, 403);
  }

  let body: any;
  try { body = await req.json(); } catch { return json({ error: "Invalid request." }, 400); }
  const targetUserId = String(body?.targetUserId || "");
  const action = String(body?.action || "");

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(targetUserId)) {
    return json({ error: "Enter a valid user ID." }, 400);
  }
  if (targetUserId === userData.user.id) {
    return json({ error: "You cannot change your own Master Admin role here." }, 400);
  }

  if (action === "grant_admin") {
    const { error } = await adminClient.from("app_roles").upsert({
      user_id: targetUserId, role: "admin", granted_by: userData.user.id
    });
    if (error) return json({ error: "Could not grant admin access." }, 500);
    return json({ success: true, message: "Administrator access granted." });
  }

  if (action === "revoke_admin") {
    const { error } = await adminClient.from("app_roles")
      .delete().eq("user_id", targetUserId).eq("role", "admin");
    if (error) return json({ error: "Could not remove admin access." }, 500);
    return json({ success: true, message: "Administrator access removed." });
  }

  return json({ error: "Unsupported action." }, 400);
});
