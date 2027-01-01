import Link from "next/link";
import { requireAdmin } from "@/lib/portal/auth";
import { signOutAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  await requireAdmin();

  return (
    <main className="pt-main">
      <div className="pt-nav" style={{ marginBottom: 18 }}>
        <h1 className="pt-title">Administration</h1>
        <form action={signOutAction}>
          <button className="pt-btn" type="submit">Log Out</button>
        </form>
      </div>
      <div className="pt-cols3">
        <Link href="/portal/admin/clients" className="pt-card pt-tile">
          <span className="pt-tile-t">Clients</span>
          <span className="pt-muted">Companies, logins &amp; notifications</span>
        </Link>
        <Link href="/portal/admin/shipments" className="pt-card pt-tile">
          <span className="pt-tile-t">Shipments</span>
          <span className="pt-muted">Orders, B/L, documents</span>
        </Link>
        <Link href="/portal/admin/settings" className="pt-card pt-tile">
          <span className="pt-tile-t">Settings</span>
          <span className="pt-muted">Dropdown options</span>
        </Link>
        <Link href="/portal/admin/security" className="pt-card pt-tile">
          <span className="pt-tile-t">Security</span>
          <span className="pt-muted">Two-factor authentication</span>
        </Link>
      </div>
    </main>
  );
}
