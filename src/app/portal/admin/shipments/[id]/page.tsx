import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/portal/auth";
import { getDropdownOptions, getShipment, listClientOptions } from "@/lib/portal/db";
import ShipmentForm from "../ShipmentForm";
import { updateShipment, deleteShipment } from "../actions";

export const dynamic = "force-dynamic";

export default async function EditShipment({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const [shipment, clients, dropdowns] = await Promise.all([
    getShipment(id),
    listClientOptions(),
    getDropdownOptions(),
  ]);
  if (!shipment) notFound();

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
      <form action={remove} style={{ marginTop: 16 }}>
        <button className="pt-btn pt-danger" type="submit">Delete shipment</button>
      </form>
    </main>
  );
}
