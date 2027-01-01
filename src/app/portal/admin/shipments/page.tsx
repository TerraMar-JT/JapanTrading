import Link from "next/link";
import { requireAdmin } from "@/lib/portal/auth";
import { getDocumentsByShipment, listShipments, STATUS_LABELS } from "@/lib/portal/db";
import { DOC_DEFS } from "@/lib/portal/documents";

export const dynamic = "force-dynamic";

const DOC_STATUS_LABEL: Record<string, string> = {
  available: "Available",
  pending: "Pending",
  na: "N/A",
};

export default async function AdminShipments() {
  await requireAdmin();
  const [shipments, docsByShipment] = await Promise.all([
    listShipments(),
    getDocumentsByShipment(),
  ]);

  return (
    <main className="pt-main">
      <div className="pt-nav" style={{ marginBottom: 18 }}>
        <h1 className="pt-title">Shipments</h1>
        <div className="pt-actions">
          <Link className="pt-btn" href="/portal/admin">← Admin</Link>
          <Link className="pt-btn primary" href="/portal/admin/shipments/new">+ Add shipment</Link>
        </div>
      </div>

      {shipments.length === 0 ? (
        <div className="pt-card">
          <p className="pt-muted">No shipments yet. Use “+ Add shipment” to create the first one.</p>
        </div>
      ) : (
        <>
          <p className="pt-muted" style={{ margin: "0 0 10px" }}>
            Click a shipment to see which documents are uploaded, pending or N/A.
          </p>
          {shipments.map((s) => {
            const docs = docsByShipment[s.id] ?? {};
            const available = DOC_DEFS.filter((d) => docs[d.key]?.status === "available").length;
            return (
              <details key={s.id} className="pt-ship-item">
                <summary className="pt-ship-sum">
                  <div className="pt-ship-sum-inner">
                    <span className="pt-ship-sum-main">
                      <b>{s.client_name}</b>
                      <span className="pt-muted"> · {s.po_no ?? "—"} / {s.jt_no}</span>
                      <span className="pt-ship-sub">
                        {s.product ?? "—"} · {s.origin ?? "—"} → {s.destination ?? "—"} · ETA{" "}
                        {s.eta ?? "—"}
                      </span>
                    </span>
                    <span className="pt-ship-sum-r">
                      <span className={`pt-badge ${s.status}`}>{STATUS_LABELS[s.status]}</span>
                      <span className="pt-docs-count">
                        {available}/{DOC_DEFS.length} docs
                      </span>
                      <span className="pt-chev" aria-hidden="true">▸</span>
                    </span>
                  </div>
                </summary>
                <div className="pt-ship-panel">
                  <table className="pt-table">
                    <thead>
                      <tr>
                        <th>Document</th>
                        <th>Status</th>
                        <th>File</th>
                        <th>Updated</th>
                      </tr>
                    </thead>
                    <tbody>
                      {DOC_DEFS.map((def) => {
                        const row = docs[def.key];
                        const status = row?.status ?? "pending";
                        return (
                          <tr key={def.key}>
                            <td>{row?.name ?? def.label}</td>
                            <td>
                              <span className={`pt-badge doc-${status}`}>
                                {DOC_STATUS_LABEL[status]}
                              </span>
                            </td>
                            <td>
                              {row?.original_filename ? (
                                row.original_filename
                              ) : (
                                <span className="pt-muted">—</span>
                              )}
                            </td>
                            <td className="pt-muted">
                              {row?.uploaded_at ? row.uploaded_at.slice(0, 10) : "—"}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  <div className="pt-actions" style={{ marginTop: 12 }}>
                    <Link
                      className="pt-btn primary"
                      href={`/portal/admin/shipments/${s.id}/documents`}
                    >
                      Manage documents
                    </Link>
                    <Link className="pt-btn" href={`/portal/admin/shipments/${s.id}`}>
                      Edit shipment
                    </Link>
                  </div>
                </div>
              </details>
            );
          })}
        </>
      )}
    </main>
  );
}
