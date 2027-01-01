import { redirect } from "next/navigation";
import { getProfile } from "@/lib/portal/auth";
import { signOutAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function BuyerDashboard() {
  const profile = await getProfile();
  if (!profile) redirect("/portal/login");

  return (
    <main className="pt-main">
      <div className="pt-nav" style={{ marginBottom: 18 }}>
        <h1 className="pt-title">Buyer Dashboard</h1>
        <form action={signOutAction}>
          <button className="pt-btn" type="submit">Log Out</button>
        </form>
      </div>
      <div className="pt-card">
        <p>You are signed in.</p>
        <p className="pt-muted">Login ID: {profile.login_id}</p>
        <p className="pt-muted" style={{ marginTop: 10 }}>
          Next: Overview cards, Active Shipments, and Shipping Documents (with the ship
          animation, Preview / Download and Download All) — wired to your company&rsquo;s data.
        </p>
      </div>
    </main>
  );
}
