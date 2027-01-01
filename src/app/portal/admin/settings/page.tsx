import Link from "next/link";
import { requireAdmin } from "@/lib/portal/auth";
import { getDropdownOptions } from "@/lib/portal/db";
import SettingsForm from "./SettingsForm";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  await requireAdmin();
  const opts = await getDropdownOptions();
  return (
    <main className="pt-main">
      <div className="pt-nav" style={{ marginBottom: 18 }}>
        <h1 className="pt-title">Settings</h1>
        <Link className="pt-btn" href="/portal/admin">← Admin</Link>
      </div>
      <SettingsForm initial={opts} />
    </main>
  );
}
