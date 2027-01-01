import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/portal/auth";
import { getDocuments, getDropdownOptions, getShipment, listClientOptions } from "@/lib/portal/db";
import { DOC_DEFS } from "@/lib/portal/documents";
import ShipmentForm from "../ShipmentForm";
import { updateShipment, deleteShipment } from "../actions";

export const dynamic = "force-dynamic";

const DOC_STATUS_LABEL: Record<string, string> = {
  available: "Available",
  pending: "Pending",
  na: "N/A",
};

export default async function EditShipment({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const [shipment, clients, dropdowns, docs] = await Promise.all([
    getShipment(id),
    listClientOptions(),
    getDropdownOptions(),
    getDocuments(id),
  ]);
  if (!shipment) notFound();

  const available = DOC_DEFS.filter((d) => docs[d.key]?.status === "available").length;

  const update = updateShipment.bind(null, id);
  const remove = deleteShipment.bind(null, id);

  return (
    <main className="pt-main">
      <div className="pt-nav" style={{ marginBottom: 18 }}>
        <h1 className="pt-title">Edit shipment</h1>
        <div className="pt-actions">
          <Link className="pt-btn" href="/portal/admin/shipments">← Shipments</Link>
          <Link className="pt-btn primary" href={`/portal/admin/shipments/${id}/documents`}>
            Manage documents
          </Link>
        </div>
      </div>
      <ShipmentForm
        action={update}
        clients={clients}
        dropdowns={dropdowns}
        initial={shipment}
        submitLabel="Save changes"
      />
      <section className="pt-card" style={{ marginTop: 18 }}>
        <div className="pt-nav" style={{ minHeight: 0, marginBottom: 12 }}>
          <h2 className="pt-h2" style={{ margin: 0 }}>
            Documents <span className="pt-muted">({available}/{DOC_DEFS.length} available)</span>
          </h2>
          <Link className="pt-btn" href={`/portal/admin/shipments/${id}/documents`}>
            Manage documents
          </Link>
        </div>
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
                    <span className={`pt-badge doc-${status}`}>{DOC_STATUS_LABEL[status]}</span>
                  </td>
                  <td>
                    {row?.original_filename ? (
                      row.original_filename
                    ) : (
                      <span className="pt-muted">—</span>
                    )}
                  </td>
                  <td className="pt-muted">{row?.uploaded_at ? row.uploaded_at.slice(0, 10) : "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <form action={remove} style={{ marginTop: 16 }}>
        <button className="pt-btn pt-danger" type="submit">Delete shipment</button>
      </form>
    </main>
  );
}
