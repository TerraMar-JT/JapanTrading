import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/portal/auth";
import { getClient } from "@/lib/portal/db";
import EditClientForm from "../EditClientForm";
import ResendInviteButton from "../ResendInviteButton";

export const dynamic = "force-dynamic";

export default async function EditClientPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const client = await getClient(id);
  if (!client) notFound();
  return (
    <main className="pt-main">
      <div className="pt-nav" style={{ marginBottom: 18 }}>
        <h1 className="pt-title">Edit client</h1>
        <Link className="pt-btn" href="/portal/admin/clients">← Clients</Link>
      </div>
      <EditClientForm client={client} />
      <ResendInviteButton clientId={client.id} />
    </main>
  );
}
