import { redirect } from "next/navigation";
import { getProfile, portalConfigured } from "@/lib/portal/auth";

export const dynamic = "force-dynamic";

export default async function PortalIndex() {
  if (!portalConfigured()) redirect("/portal/login");
  const profile = await getProfile();
  if (!profile) redirect("/portal/login");
  redirect(profile.role === "admin" ? "/portal/admin" : "/portal/dashboard");
}
