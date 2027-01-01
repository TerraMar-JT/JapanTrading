import { redirect } from "next/navigation";
import { getProfile } from "@/lib/portal/auth";
import { signOutAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  const profile = await getProfile();
  if (!profile) redirect("/portal/login");
  if (profile.role !== "admin") redirect("/portal/dashboard");

  return (
    <main className="pt-main">
      <div className="pt-nav" style={{ marginBottom: 18 }}>
        <h1 className="pt-title">Administration</h1>
        <form action={signOutAction}>
          <button className="pt-btn" type="submit">Log Out</button>
        </form>
      </div>
      <div className="pt-card">
        <p>Signed in as administrator.</p>
        <p className="pt-muted" style={{ marginTop: 10 }}>
          Next: Clients &amp; invitations, shipments (B/L No., Destination Port), document
          upload (7 fixed + 3 named &ldquo;Other&rdquo;), settings, and the automatic ETA email.
        </p>
      </div>
    </main>
  );
}
