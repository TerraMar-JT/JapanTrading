"use client";

import { useActionState } from "react";
import { updateClient } from "./actions";
import type { ClientRow } from "@/lib/portal/db";

export default function EditClientForm({ client }: { client: ClientRow }) {
  const action = updateClient.bind(null, client.id);
  const [state, formAction, pending] = useActionState(action, null);
  return (
    <form action={formAction} className="pt-card pt-form" style={{ maxWidth: 560 }}>
      <label>
        Login ID (cannot be changed)
        <input value={client.login_id ?? "—"} readOnly disabled />
      </label>
      <label>
        Company name
        <input name="name" defaultValue={client.name} required />
      </label>
      <label>
        Country
        <input name="country" defaultValue={client.country ?? ""} />
      </label>
      <label>
        Contact person
        <input name="contact" defaultValue={client.contact_person ?? ""} />
      </label>
      <label>
        Notification emails (one per line)
        <textarea name="emails" rows={3} defaultValue={client.emails.join("\n")} />
      </label>
      <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 14 }}>
        <button className="pt-btn primary" type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save changes"}
        </button>
        {state?.ok ? <span className="pt-ok">Saved ✓</span> : null}
        {state?.error ? <span className="pt-err">{state.error}</span> : null}
      </div>
    </form>
  );
}
