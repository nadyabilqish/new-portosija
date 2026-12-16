import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

interface RegisterPayload {
  name?: string;
  email?: string;
  password?: string;
  inviteCode?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return json({ message: "Method not allowed." }, 405);
  }

  let payload: RegisterPayload;
  try {
    payload = (await req.json()) as RegisterPayload;
  } catch {
    return json({ message: "Invalid request body." }, 400);
  }

  const name = (payload.name ?? "").trim();
  const email = (payload.email ?? "").trim().toLowerCase();
  const password = payload.password ?? "";
  const inviteCode = (payload.inviteCode ?? "").trim();

  if (!name || name.length > 120) {
    return json({ message: "Enter your full name." }, 400);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ message: "Enter a valid email address." }, 400);
  }
  if (password.length < 8) {
    return json({ message: "Your password must be at least 8 characters long." }, 400);
  }
  if (!inviteCode) {
    return json({ message: "Enter your invitation code." }, 400);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const serviceKey =
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEY") ?? "";
  if (!supabaseUrl || !serviceKey) {
    return json({ message: "Server is not configured." }, 500);
  }

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // 1. Atomically consume the invitation (code must be active and match the email).
  const { data: invitation, error: inviteError } = await admin.rpc("reserve_invitation", {
    p_code: inviteCode,
    p_email: email,
  });
  if (inviteError) {
    return json(
      {
        message:
          inviteError.message ||
          "That invitation code is invalid, expired, or does not match this email.",
      },
      400,
    );
  }
  const invitationId = (invitation as { id?: string } | null)?.id;
  if (!invitationId) {
    return json(
      { message: "That invitation code is invalid, expired, or does not match this email." },
      400,
    );
  }

  const releaseInvitation = async () => {
    await admin
      .from("invitations")
      .update({ status: "active", used_at: null, used_by: null })
      .eq("id", invitationId);
  };

  // 2. Create the auth account with a confirmed email.
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name },
  });
  if (createError || !created.user) {
    await releaseInvitation();
    const message = createError?.message?.toLowerCase().includes("already")
      ? "An account with that email already exists. Try signing in instead."
      : "Could not create the account. Please try again.";
    return json({ message }, 400);
  }

  // 3. Create the draft portfolio with the default student record.
  const { error: draftError } = await admin.rpc("create_student_draft", {
    p_user_id: created.user.id,
    p_name: name,
    p_email: email,
  });
  if (draftError) {
    await admin.auth.admin.deleteUser(created.user.id);
    await releaseInvitation();
    console.error("create_student_draft failed", draftError.message);
    return json({ message: "Could not create the portfolio draft. Please try again." }, 500);
  }

  // 4. Record who used the invitation.
  const { error: linkError } = await admin
    .from("invitations")
    .update({ used_by: created.user.id })
    .eq("id", invitationId);
  if (linkError) {
    console.error("Failed to mark invitation used_by", linkError.message);
  }

  return json(
    { message: "Invitation accepted. Your account is ready — you can sign in now." },
    200,
  );
});
