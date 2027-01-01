"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { portalConfigured } from "@/lib/portal/auth";

type LoginState = { error?: string } | null;

// Sign in with a Login ID (not an email). The service-role client maps the
// auto-issued Login ID to the underlying auth user's email, then we sign in.
export async function signInAction(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  if (!portalConfigured()) return { error: "The portal is not configured yet." };
  const loginId = String(formData.get("loginId") || "").trim();
  const password = String(formData.get("password") || "");
  if (!loginId || !password) return { error: "Enter your Login ID and password." };

  let role = "buyer";
  try {
    const admin = createAdminClient();
    const { data: prof } = await admin
      .from("profiles")
      .select("id,role")
      .eq("login_id", loginId)
      .maybeSingle();
    if (!prof) return { error: "Invalid Login ID or password." };
    role = prof.role;
    const { data: u } = await admin.auth.admin.getUserById(prof.id);
    const email = u?.user?.email ?? undefined;
    if (!email) return { error: "Invalid Login ID or password." };

    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: "Invalid Login ID or password." };
  } catch {
    return { error: "Sign-in is temporarily unavailable. Please try again shortly." };
  }

  redirect(role === "admin" ? "/portal/admin" : "/portal/dashboard");
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/portal/login");
}

type SetPasswordState = { error?: string } | null;

// First-time password setup: a BUYER whose password has not been set yet enters
// their Login ID and chooses a password. Only works once (password_set flips true).
export async function setInitialPasswordAction(
  _prev: SetPasswordState,
  formData: FormData
): Promise<SetPasswordState> {
  if (!portalConfigured()) return { error: "The portal is not configured yet." };
  const loginId = String(formData.get("loginId") || "").trim();
  const password = String(formData.get("password") || "");
  const confirm = String(formData.get("confirm") || "");
  if (!loginId || !password) return { error: "Enter your Login ID and a new password." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  if (password !== confirm) return { error: "The passwords do not match." };

  try {
    const admin = createAdminClient();
    const { data: prof } = await admin
      .from("profiles")
      .select("id,role,password_set")
      .eq("login_id", loginId)
      .maybeSingle();
    // Only unset BUYER accounts may set a password here (admins are excluded).
    if (!prof || prof.role !== "buyer" || prof.password_set) {
      return {
        error:
          "This Login ID cannot set a password here. If you already have a password, please sign in.",
      };
    }
    const { error: uErr } = await admin.auth.admin.updateUserById(prof.id, { password });
    if (uErr) return { error: "Could not set the password. Please try again." };
    await admin.from("profiles").update({ password_set: true }).eq("id", prof.id);

    const { data: u } = await admin.auth.admin.getUserById(prof.id);
    const email = u?.user?.email ?? undefined;
    if (email) {
      const supabase = await createClient();
      await supabase.auth.signInWithPassword({ email, password });
    }
  } catch {
    return { error: "Something went wrong. Please try again." };
  }
  redirect("/portal/dashboard");
}
