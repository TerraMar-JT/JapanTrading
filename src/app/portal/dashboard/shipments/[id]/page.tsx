import Link from "next/link";
import { notFound } from "next/navigation";
import { requireBuyer } from "@/lib/portal/auth";
import { getDocuments, getShipment, STATUS_LABELS } from "@/lib/portal/db";
import { DOC_DEFS } from "@/lib/portal/documents";
import { signDocUrl } from "@/lib/portal/storage";

export const dynamic = "force-dynamic";

export default async function BuyerShipment({ params }: { params: Promise<{ id: string }> }) {
  await requireBuyer();
  const { id } = await params;
  // getShipment uses the buyer's RLS-scoped session: returns the row only if it
  // belongs to the buyer's company. Null → not theirs (or missing).
  const shipment = await getShipment(id);
  if (!shipment) notFound();
  const docs = await getDocuments(id);

  // Buyers see Available (with links) and Pending (awaiting). N/A rows are hidden.
  const rows = DOC_DEFS.map((def) => ({ def, row: docs[def.key] })).filter(
    ({ row }) => (row?.status ?? "pending") !== "na"
  );

  const links: Record<string, { view: string; download: string }> = {};
  await Promise.all(
    rows.map(async ({ def, row }) => {
      if (row?.status === "available" && row.storage_path) {
        const l = await signDocUrl(row.storage_path, row.original_filename ?? undefined);
        if (l) links[def.key] = l;
      }
    })
  );

  const availableCount = rows.filter(({ row }) => row?.status === "available").length;

  return (
    <main className="pt-main">
      <div className="pt-nav" style={{ marginBottom: 6 }}>
        <div>
          <h1 className="pt-title">Shipping Documents</h1>
          <p className="pt-muted">
            {shipment.product ?? "—"} · {shipment.po_no ?? "—"} / {shipment.jt_no} · ETA{" "}
            {shipment.eta ?? "—"}
          </p>
        </div>
        <Link className="pt-btn" href="/portal/dashboard">← Dashboard</Link>
      </div>

      {/* Gentle ship animation (respects reduced-motion). */}
      <div className="pt-sea" aria-hidden="true">
        <div className="pt-ship">
          <svg width="74" height="40" viewBox="0 0 74 40" fill="none">
            <path d="M6 26h54l-6 9H12z" fill="#0d2c40" />
            <rect x="30" y="6" width="3" height="20" fill="#c6a77d" />
            <path d="M33 8l16 9-16 5z" fill="#fff" />
            <path d="M33 10v12l-12-6z" fill="#e7eef2" />
          </svg>
        </div>
        <span className={`pt-badge ${shipment.status}`} style={{ position: "relative", zIndex: 1 }}>
          {STATUS_LABELS[shipment.status]}
        </span>
      </div>

      <div className="pt-card">
        <div className="pt-nav" style={{ minHeight: 0, marginBottom: 12 }}>
          <h2 className="pt-h2" style={{ margin: 0 }}>Documents</h2>
          {availableCount > 0 ? (
            <a className="pt-btn primary" href={`/portal/dashboard/shipments/${id}/zip`}>
              Download All ({availableCount})
            </a>
          ) : null}
        </div>
        <table className="pt-table">
          <thead>
            <tr>
              <th>Document</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ def, row }) => {
              const status = row?.status ?? "pending";
              const link = links[def.key];
              return (
                <tr key={def.key}>
                  <td>{row?.name ?? def.label}</td>
                  <td>
                    <span className={`pt-badge doc-${status}`}>
                      {status === "available" ? "Available" : "Pending"}
                    </span>
                  </td>
                  <td>
                    {link ? (
                      <div className="pt-actions">
                        <a className="pt-btn" href={link.view} target="_blank" rel="noopener noreferrer">
                          Preview
                        </a>
                        <a className="pt-btn primary" href={link.download}>Download</a>
                      </div>
                    ) : (
                      <span className="pt-muted">Awaiting upload</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </main>
  );
}
