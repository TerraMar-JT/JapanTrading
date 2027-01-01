import Link from "next/link";
import { requireAdmin } from "@/lib/portal/auth";
import { getDropdownOptions, listClientOptions } from "@/lib/portal/db";
import ShipmentForm from "../ShipmentForm";
import { createShipment } from "../actions";

export const dynamic = "force-dynamic";

export default async function NewShipment() {
  await requireAdmin();
  const [clients, dropdowns] = await Promise.all([listClientOptions(), getDropdownOptions()]);

  return (
    <main className="pt-main">
      <div className="pt-nav" style={{ marginBottom: 18 }}>
        <h1 className="pt-title">Add shipment</h1>
        <Link className="pt-btn" href="/portal/admin/shipments">← Shipments</Link>
      </div>
      {clients.length === 0 ? (
        <div className="pt-card">
          <p className="pt-muted">
            Create a client first under <Link href="/portal/admin/clients">Clients</Link>, then add
            its shipments here.
          </p>
        </div>
      ) : (
        <ShipmentForm
          action={createShipment}
          clients={clients}
          dropdowns={dropdowns}
          submitLabel="Create shipment"
        />
      )}
    </main>
  );
}
