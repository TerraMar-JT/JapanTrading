import Link from "next/link";
import { requireAdmin } from "@/lib/portal/auth";
import { listClients } from "@/lib/portal/db";
import AddClientForm from "./AddClientForm";

export const dynamic = "force-dynamic";

export default async function ClientsPage() {
  await requireAdmin();
  const clients = await listClients();

  return (
    <main className="pt-main">
      <div className="pt-nav" style={{ marginBottom: 18 }}>
        <h1 className="pt-title">Clients</h1>
        <Link className="pt-btn" href="/portal/admin">← Admin</Link>
      </div>
      <div className="pt-cols">
        <section className="pt-card">
          <h2 className="pt-h2">Companies ({clients.length})</h2>
          {clients.length === 0 ? (
            <p className="pt-muted" style={{ marginTop: 8 }}>
              No clients yet. Add your first one on the right.
            </p>
          ) : (
            <table className="pt-table" style={{ marginTop: 10 }}>
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Login ID</th>
                  <th>Country</th>
                  <th>Notifications</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {clients.map((c) => (
                  <tr key={c.id}>
                    <td>
                      {c.name}
                      {c.contact_person ? (
                        <>
                          <br />
                          <span className="pt-muted">{c.contact_person}</span>
                        </>
                      ) : null}
                    </td>
                    <td>
                      <code className="pt-code">{c.login_id ?? "—"}</code>
                    </td>
                    <td>{c.country ?? "—"}</td>
                    <td className="pt-muted">{c.emails.join(", ") || "—"}</td>
                    <td>
                      <Link className="pt-btn" href={`/portal/admin/clients/${c.id}`}>Edit</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
        <AddClientForm />
      </div>
    </main>
  );
}
