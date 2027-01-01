import Link from "next/link";
import { requireAdmin } from "@/lib/portal/auth";

export const dynamic = "force-dynamic";

export default async function AdminShipments() {
  await requireAdmin();
  return (
    <main className="pt-main">
      <div className="pt-nav" style={{ marginBottom: 18 }}>
        <h1 className="pt-title">Shipments</h1>
        <Link className="pt-btn" href="/portal/admin">← Admin</Link>
      </div>
      <div className="pt-card">
        <p className="pt-muted">
          Shipment management (add / edit with B/L No. and Destination Port, 7 fixed + 3 named
          &ldquo;Other&rdquo; documents, and the automatic ETA email) is being built next.
        </p>
      </div>
    </main>
  );
}
