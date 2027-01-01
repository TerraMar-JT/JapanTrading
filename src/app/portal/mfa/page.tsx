"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function MfaChallenge() {
  const clientRef = useRef<ReturnType<typeof createClient> | null>(null);
  const [factorId, setFactorId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const supabase = createClient();
    clientRef.current = supabase;
    (async () => {
      const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aal?.currentLevel === "aal2") {
        window.location.href = "/portal/admin";
        return;
      }
      const { data } = await supabase.auth.mfa.listFactors();
      const totp = data?.totp?.find((f) => f.status === "verified");
      if (!totp) {
        window.location.href = "/portal/login";
        return;
      }
      setFactorId(totp.id);
      setReady(true);
    })();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const supabase = clientRef.current;
    if (!supabase || !factorId) return;
    setBusy(true);
    setError("");
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code });
    setBusy(false);
    if (error) {
      setError("Invalid code. Please try again.");
      return;
    }
    window.location.href = "/portal/admin";
  }

  return (
    <main className="pt-main">
      <div className="pt-login">
        <p className="pt-eyebrow">JAPAN TRADING · SECURITY</p>
        <h1>Enter your code</h1>
        <p className="pt-muted" style={{ marginTop: 6 }}>
          Enter the 6-digit code from your authenticator app.
        </p>
        <form onSubmit={submit} className="pt-form">
          <input
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={6}
            autoFocus
            placeholder="123456"
            value={code}
            disabled={!ready}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          />
          <button className="pt-btn primary" type="submit" disabled={busy || code.length < 6}>
            {busy ? "Verifying…" : "Verify →"}
          </button>
          {error ? <p className="pt-err">{error}</p> : null}
        </form>
        <p className="pt-muted" style={{ marginTop: 16 }}>
          <a href="/portal/login">← Back to sign in</a>
        </p>
      </div>
    </main>
  );
}
