import Link from "next/link";
import { requireBuyer } from "@/lib/portal/auth";
import { getMyClientName, listShipments, STATUS_LABELS } from "@/lib/portal/db";
import { signOutAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function BuyerDashboard() {
  const profile = await requireBuyer();
  const [company, shipments] = await Promise.all([getMyClientName(), listShipments()]);

  const arrived = shipments.filter((s) => s.status === "arrived").length;
  const before = shipments.filter((s) => s.status === "before_departure").length;
  const transit = shipments.filter((s) => s.status === "in_transit").length;
  const active = before + transit;

  const cards = [
    { n: arrived, l: "Completed · Arrived", accent: true },
    { n: active, l: "Active Orders" },
    { n: before, l: "Before Departure" },
    { n: transit, l: "In Transit" },
  ];

  return (
    <main className="pt-main">
      <div className="pt-nav" style={{ marginBottom: 6 }}>
        <div>
          <h1 className="pt-title">{company ?? "Buyer Dashboard"}</h1>
          <p className="pt-muted">Login ID: {profile.login_id}</p>
        </div>
        <form action={signOutAction}>
          <button className="pt-btn" type="submit">Log Out</button>
        </form>
      </div>

      <div className="pt-stats" style={{ marginTop: 18 }}>
        {cards.map((c) => (
          <div key={c.l} className={`pt-stat${c.accent ? " accent" : ""}`}>
            <div className="n">{c.n}</div>
            <div className="l">{c.l}</div>
          </div>
        ))}
      </div>

      <div className="pt-card">
        <h2 className="pt-h2">Active Shipments</h2>
        <p className="pt-muted" style={{ marginBottom: 6 }}>
          Select a shipment to view its documents.
        </p>
        {shipments.length === 0 ? (
          <p className="pt-muted" style={{ marginTop: 8 }}>
            No shipments on record yet. Your Japan Trading representative will add them here.
          </p>
        ) : (
          <table className="pt-table" style={{ marginTop: 10 }}>
            <thead>
              <tr>
                <th>PO No.</th>
                <th>JT No.</th>
                <th>Product</th>
                <th>Route</th>
                <th>B/L No.</th>
                <th>ETA</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {shipments.map((s) => (
                <tr key={s.id} className="pt-rowlink">
                  <td>{s.po_no ?? "—"}</td>
                  <td>{s.jt_no}</td>
                  <td>{s.product ?? "—"}</td>
                  <td>
                    {s.origin ?? "—"} <span className="pt-muted">→</span> {s.destination ?? "—"}
                  </td>
                  <td>{s.bl_no ?? "—"}</td>
                  <td>{s.eta ?? "—"}</td>
                  <td>
                    <span className={`pt-badge ${s.status}`}>{STATUS_LABELS[s.status]}</span>
                  </td>
                  <td>
                    <Link className="pt-btn" href={`/portal/dashboard/shipments/${s.id}`}>
                      Documents →
                    </Link>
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
