import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type PortalRole = "admin" | "buyer";
export type PortalProfile = {
  id: string;
  role: PortalRole;
  client_id: string | null;
  login_id: string | null;
  password_set: boolean;
};

// True once the Supabase env vars are present (set in Netlify). Until then the
// portal shows a sign-in page but cannot authenticate.
export function portalConfigured(): boolean {
  return !!(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

// The signed-in user's profile (role + client), or null if not signed in.
// cache() dedupes repeated calls within a single request/render.
export const getProfile = cache(async function getProfile(): Promise<PortalProfile | null> {
  if (!portalConfigured()) return null;
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;
    const { data } = await supabase
      .from("profiles")
      .select("role,client_id,login_id,password_set")
      .eq("id", user.id)
      .single();
    if (!data) return null;
    return {
      id: user.id,
      role: data.role as PortalRole,
      client_id: data.client_id,
      login_id: data.login_id,
      password_set: data.password_set,
    };
  } catch {
    // Config/connectivity error — treat as signed-out rather than crashing the page.
    return null;
  }
});

// Guards for server components / actions. Redirect rather than throw.
export async function requireAdmin(): Promise<PortalProfile> {
  const p = await getProfile();
  if (!p) redirect("/portal/login");
  if (p.role !== "admin") redirect("/portal/dashboard");
  // If this admin has enabled two-factor auth, require the 6-digit step (AAL2).
  let needsMfa = false;
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    needsMfa = !!data && data.nextLevel === "aal2" && data.currentLevel !== "aal2";
  } catch {
    needsMfa = false;
  }
  if (needsMfa) redirect("/portal/mfa");
  return p;
}

export async function requireBuyer(): Promise<PortalProfile> {
  const p = await getProfile();
  if (!p) redirect("/portal/login");
  if (p.role !== "buyer") redirect("/portal/admin");
  return p;
}
