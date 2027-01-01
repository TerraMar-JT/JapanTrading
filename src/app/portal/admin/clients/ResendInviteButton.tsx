"use client";

import { useActionState } from "react";
import { resendInvite } from "./actions";

export default function ResendInviteButton({ clientId }: { clientId: string }) {
  const action = resendInvite.bind(null, clientId);
  const [state, formAction, pending] = useActionState(action, null);
  return (
    <form action={formAction} style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 14 }}>
      <button className="pt-btn" type="submit" disabled={pending}>
        {pending ? "Sending…" : "Resend invitation email"}
      </button>
      {state?.ok ? <span className="pt-ok">Invitation sent ✓</span> : null}
      {state?.error ? <span className="pt-err">{state.error}</span> : null}
    </form>
  );
}
