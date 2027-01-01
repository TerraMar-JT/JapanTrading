import Link from "next/link";
import { requireAdmin } from "@/lib/portal/auth";
import { listShipments, STATUS_LABELS } from "@/lib/portal/db";

export const dynamic = "force-dynamic";

export default async function AdminShipments() {
  await requireAdmin();
  const shipments = await listShipments();

  return (
    <main className="pt-main">
      <div className="pt-nav" style={{ marginBottom: 18 }}>
        <h1 className="pt-title">Shipments</h1>
        <div className="pt-actions">
          <Link className="pt-btn" href="/portal/admin">← Admin</Link>
          <Link className="pt-btn primary" href="/portal/admin/shipments/new">+ Add shipment</Link>
        </div>
      </div>

      <div className="pt-card">
        {shipments.length === 0 ? (
          <p className="pt-muted">No shipments yet. Use “+ Add shipment” to create the first one.</p>
        ) : (
          <table className="pt-table">
            <thead>
              <tr>
                <th>Client</th>
                <th>PO / JT No.</th>
                <th>Product</th>
                <th>Route</th>
                <th>ETA</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {shipments.map((s) => (
                <tr key={s.id}>
                  <td>{s.client_name}</td>
                  <td>
                    {s.po_no ?? "—"}
                    <br />
                    <span className="pt-muted">{s.jt_no}</span>
                  </td>
                  <td>{s.product ?? "—"}</td>
                  <td>
                    {s.origin ?? "—"} <span className="pt-muted">→</span> {s.destination ?? "—"}
                  </td>
                  <td>{s.eta ?? "—"}</td>
                  <td>
                    <span className={`pt-badge ${s.status}`}>{STATUS_LABELS[s.status]}</span>
                  </td>
                  <td>
                    <Link className="pt-btn" href={`/portal/admin/shipments/${s.id}`}>Edit</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </main>
  );
}
