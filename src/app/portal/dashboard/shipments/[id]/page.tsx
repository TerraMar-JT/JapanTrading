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
  const [shipment, docs] = await Promise.all([getShipment(id), getDocuments(id)]);
  if (!shipment) notFound();

  // Buyers see Available (with links) and Pending (awaiting). N/A rows are hidden.
  const rows = DOC_DEFS.map((def) => ({ def, row: docs[def.key] })).filter(
    ({ row }) => (row?.status ?? "pending") !== "na"
  );
  // Available (with Preview/Download) first; Pending (Awaiting upload) below. Stable sort.
  rows.sort(
    (a, b) =>
      (a.row?.status === "available" ? 0 : 1) - (b.row?.status === "available" ? 0 : 1)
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

  // Ship position & status popup reflect where the shipment is on its voyage.
  const shipClass =
    shipment.status === "arrived"
      ? "pt-ship-arrived"
      : shipment.status === "in_transit"
      ? "pt-ship-transit"
      : "";
  const popClass =
    shipment.status === "arrived"
      ? "pt-pop-right"
      : shipment.status === "in_transit"
      ? "pt-pop-center"
      : "pt-pop-left";
  const popLabel = shipment.status === "arrived" ? "Arrived!" : STATUS_LABELS[shipment.status];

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

      {/* The Japan Trading flagship sailing origin → destination; position reflects status. */}
      <div className="pt-sea">
        <span className="pt-port pt-port-l">
          <i>Origin</i>
          <b>{shipment.origin ?? "—"}</b>
        </span>
        <span className="pt-port pt-port-r">
          <i>Destination</i>
          <b>{shipment.destination ?? "—"}</b>
        </span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={`pt-ship-img ${shipClass}`}
          src="/client-portal/flagship.png"
          alt=""
          aria-hidden="true"
        />
        <span className={`pt-seapop ${popClass}`}>{popLabel}</span>
      </div>

      <div className="pt-card pt-docnarrow">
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
                  <td style={{ textAlign: "right" }}>
                    {link ? (
                      <>
                        <a className="pt-btn" href={link.view} target="_blank" rel="noopener noreferrer">
                          Preview
                        </a>
                        <a
                          className="pt-btn primary"
                          href={link.download}
                          style={{ marginLeft: 8 }}
                        >
                          Download
                        </a>
                      </>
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
