"use client";

import { useActionState } from "react";
import { resetPassword } from "./actions";

export default function ResetPasswordButton({ clientId }: { clientId: string }) {
  const action = resetPassword.bind(null, clientId);
  const [state, formAction, pending] = useActionState(action, null);

  function confirmReset(e: React.FormEvent<HTMLFormElement>) {
    const ok = window.confirm(
      "Reset this buyer’s password?\n\nTheir current password will stop working and a reset email will be sent. They must set a new password via “First time? Set your password”.\n\nOK = Reset   /   Cancel = Keep"
    );
    if (!ok) e.preventDefault();
  }

  return (
    <form
      action={formAction}
      onSubmit={confirmReset}
      style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}
    >
      <button className="pt-btn pt-danger" type="submit" disabled={pending}>
        {pending ? "Resetting…" : "Reset password"}
      </button>
      {state?.ok ? <span className="pt-ok">Password reset ✓</span> : null}
      {state?.warn ? <span className="pt-muted">{state.warn}</span> : null}
      {state?.error ? <span className="pt-err">{state.error}</span> : null}
    </form>
  );
}
