import Link from "next/link";
import { requireAdmin } from "@/lib/portal/auth";
import MfaSetup from "./MfaSetup";

export const dynamic = "force-dynamic";

export default async function SecurityPage() {
  await requireAdmin();
  return (
    <main className="pt-main">
      <div className="pt-nav" style={{ marginBottom: 18 }}>
        <h1 className="pt-title">Security</h1>
        <Link className="pt-btn" href="/portal/admin">← Admin</Link>
      </div>
      <MfaSetup />
    </main>
  );
}
