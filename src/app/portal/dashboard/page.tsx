import { requireBuyer } from "@/lib/portal/auth";
import { getMyClientName, listShipments } from "@/lib/portal/db";
import { signOutAction } from "../actions";
import BuyerShipments from "./BuyerShipments";

export const dynamic = "force-dynamic";

export default async function BuyerDashboard() {
  const profile = await requireBuyer();
  const [company, shipments] = await Promise.all([getMyClientName(), listShipments()]);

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
      <BuyerShipments shipments={shipments} />
    </main>
  );
}
