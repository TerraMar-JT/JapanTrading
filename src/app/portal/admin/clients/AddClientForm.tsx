"use client";

import { useActionState, useRef } from "react";
import { createClientAction } from "./actions";

export default function AddClientForm() {
  const [state, action, pending] = useActionState(createClientAction, null);
  const sendRef = useRef<HTMLInputElement>(null);

  // Ask before sending the invitation email (only if emails were entered).
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    const raw = (e.currentTarget.elements.namedItem("emails") as HTMLTextAreaElement)?.value || "";
    const list = raw.split(/[\n,]/).map((s) => s.trim()).filter(Boolean);
    let send = "no";
    if (list.length) {
      send = window.confirm(
        `Send the invitation email now to:\n\n${list.join("\n")}\n\nOK = Yes, send   /   Cancel = No, don’t send`
      )
        ? "yes"
        : "no";
    }
    if (sendRef.current) sendRef.current.value = send;
  }

  return (
    <section className="pt-card">
      <h2 className="pt-h2">Add client</h2>
      <form action={action} onSubmit={handleSubmit} className="pt-form">
        <input type="hidden" name="sendInvite" ref={sendRef} defaultValue="no" />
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
