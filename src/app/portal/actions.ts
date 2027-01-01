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

  const admin = createAdminClient();
  const { data: prof } = await admin
    .from("profiles")
    .select("id,role")
    .eq("login_id", loginId)
    .maybeSingle();

  let role: string = "buyer";
  let email: string | undefined;
  if (prof) {
    role = prof.role;
    const { data: u } = await admin.auth.admin.getUserById(prof.id);
    email = u?.user?.email ?? undefined;
  }
  if (!email) return { error: "Invalid Login ID or password." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "Invalid Login ID or password." };

  redirect(role === "admin" ? "/portal/admin" : "/portal/dashboard");
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/portal/login");
}
