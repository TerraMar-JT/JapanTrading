"use client";

import { useActionState } from "react";
import { createClientAction } from "./actions";

export default function AddClientForm() {
  const [state, action, pending] = useActionState(createClientAction, null);
  return (
    <section className="pt-card">
      <h2 className="pt-h2">Add client</h2>
      {state?.ok ? (
        <div className="pt-note">
          <p>
            <b>{state.name}</b> created.
          </p>
          <p style={{ marginTop: 8 }}>
            Login ID: <code className="pt-code">{state.loginId}</code>
          </p>
          {state.invited ? (
            <p className="pt-muted" style={{ marginTop: 8 }}>
              Invitation email sent to: {state.sentTo?.join(", ")}. The buyer sets their own
              password on first sign-in.
            </p>
          ) : (
            <p className="pt-muted" style={{ marginTop: 8 }}>
              No notification email was provided, so no invitation was sent. Add one via Edit and
              use “Resend invitation”, or share the Login ID directly.
            </p>
          )}
        </div>
      ) : null}
      <form action={action} className="pt-form">
        <label>
          Company name
          <input name="name" required />
        </label>
        <label>
          Country
          <input name="country" />
        </label>
        <label>
          Contact person
          <input name="contact" />
        </label>
        <label>
          Notification emails (one per line)
          <textarea name="emails" rows={3} />
        </label>
        {state?.error ? <p className="pt-err">{state.error}</p> : null}
        <button className="pt-btn primary" type="submit" disabled={pending}>
          {pending ? "Creating…" : "Create client & login"}
        </button>
      </form>
    </section>
  );
}
