import "server-only";
import { createClient } from "@supabase/supabase-js";

// Service-role client — SERVER ONLY. Bypasses RLS, so every caller MUST do its own
// authorization check (role + client ownership) before using it. Never import in client code.
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}
