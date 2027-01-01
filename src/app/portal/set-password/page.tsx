"use client";

import { useActionState } from "react";
import { setInitialPasswordAction } from "../actions";

export default function SetPassword() {
  const [state, action, pending] = useActionState(setInitialPasswordAction, null);
  return (
    <main className="pt-main">
      <div className="pt-login">
        <p className="pt-eyebrow">JAPAN TRADING · FIRST-TIME SETUP</p>
        <h1>Set your password</h1>
        <p className="pt-muted" style={{ marginTop: 6 }}>
          Enter the Login ID from your invitation and choose a password.
        </p>
        <form action={action} className="pt-form">
          <label htmlFor="loginId">Login ID</label>
          <input id="loginId" name="loginId" autoComplete="username" required />
          <label htmlFor="password">New password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
          />
          <label htmlFor="confirm">Confirm password</label>
          <input
            id="confirm"
            name="confirm"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
          />
          <button className="pt-btn primary" type="submit" disabled={pending}>
            {pending ? "Setting…" : "Set password & sign in"}
          </button>
          {state?.error && <p className="pt-err">{state.error}</p>}
        </form>
        <p className="pt-muted" style={{ marginTop: 16 }}>
          <a href="/portal/login">← Back to sign in</a>
        </p>
      </div>
    </main>
  );
}
