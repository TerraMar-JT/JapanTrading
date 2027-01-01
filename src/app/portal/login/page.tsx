"use client";

import { useActionState } from "react";
import { signInAction } from "../actions";

export default function PortalLogin() {
  const [state, action, pending] = useActionState(signInAction, null);
  return (
    <main className="pt-main">
      <div className="pt-login-hero" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="pt-login-ship" src="/client-portal/flagship.png" alt="" />
      </div>
      <div className="pt-login">
        <p className="pt-eyebrow">JAPAN TRADING · INVITATION ONLY</p>
        <h1>Client Portal</h1>
        <form action={action} className="pt-form">
          <label htmlFor="loginId">Login ID</label>
          <input id="loginId" name="loginId" autoComplete="username" required />
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required />
          <button className="pt-btn primary" type="submit" disabled={pending}>
            {pending ? "Signing in…" : "Log In →"}
          </button>
          {state?.error && <p className="pt-err">{state.error}</p>}
        </form>
        <p className="pt-muted" style={{ marginTop: 20 }}>
          <a href="/portal/set-password">First time? Set your password →</a>
        </p>
        <p className="pt-muted" style={{ marginTop: 12 }}>
          <a href="/portal/forgot">Forgot your password or Login ID?</a>
        </p>
        <p className="pt-muted" style={{ marginTop: 12 }}>
          Access is by invitation only. New registration is not available.
        </p>
      </div>
    </main>
  );
}
