import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/portal/auth";
import { getClient } from "@/lib/portal/db";
import EditClientForm from "../EditClientForm";
import ResendInviteButton from "../ResendInviteButton";
import ResetPasswordButton from "../ResetPasswordButton";

export const dynamic = "force-dynamic";

const INVITE_MESSAGE: Record<string, string> = {
  sent: "Invitation email sent. The buyer sets their own password on first sign-in.",
  skipped:
    "You chose not to send the invitation now. Use “Resend invitation email” below when ready.",
  none: "No notification email on file. Add one above, save, then use “Resend invitation email”.",
  failed: "The invitation email could not be sent. Check the address and use “Resend” below.",
};

export default async function EditClientPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string; invite?: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const { created, invite } = await searchParams;
  const client = await getClient(id);
  if (!client) notFound();

  return (
    <main className="pt-main">
      <div className="pt-nav" style={{ marginBottom: 18 }}>
        <h1 className="pt-title">{created ? "Client created" : "Edit client"}</h1>
        <Link className="pt-btn" href="/portal/admin/clients">← Clients</Link>
      </div>

      {created ? (
        <div className="pt-note" style={{ marginBottom: 16 }}>
          <p>
            <b>{client.name}</b> was created. Login ID:{" "}
            <code className="pt-code">{client.login_id ?? "—"}</code>
          </p>
          <p className="pt-muted" style={{ marginTop: 6 }}>
            {INVITE_MESSAGE[invite ?? "none"] ?? INVITE_MESSAGE.none}
          </p>
        </div>
      ) : null}

      <EditClientForm client={client} />
      <ResendInviteButton clientId={client.id} />
      <ResetPasswordButton clientId={client.id} />
    </main>
  );
}
