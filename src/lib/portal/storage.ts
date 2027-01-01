import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

const BUCKET = "documents";

// Short-lived signed links. Callers MUST verify the requester owns the shipment
// (e.g. via an RLS-scoped getShipment) before calling this.
export async function signDocUrl(
  path: string,
  filename?: string
): Promise<{ view: string; download: string } | null> {
  const admin = createAdminClient();
  const { data } = await admin.storage.from(BUCKET).createSignedUrl(path, 3600);
  if (!data?.signedUrl) return null;
  return {
    view: data.signedUrl,
    download: data.signedUrl + "&download=" + encodeURIComponent(filename ?? "document"),
  };
}
