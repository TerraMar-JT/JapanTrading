"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

// Convert full-width digits (０-９, common with the Japanese IME) to half-width,
// then keep digits only — so the code field accepts input in any input mode.
function toHalfWidthDigits(s: string): string {
  return s
    .replace(/[０-９]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 0xfee0))
    .replace(/[^0-9]/g, "");
}

export default function MfaSetup() {
  const [supabase] = useState(() => createClient());
  const [loading, setLoading] = useState(true);
  const [enabled, setEnabled] = useState(false);
  const [factorId, setFactorId] = useState<string | null>(null);
  const [enroll, setEnroll] = useState<{ id: string; qr: string; secret: string } | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ error?: string; ok?: string }>({});

  async function refresh() {
    setLoading(true);
    const { data } = await supabase.auth.mfa.listFactors();
    const totp = data?.totp?.find((f) => f.status === "verified");
    setEnabled(!!totp);
    setFactorId(totp?.id ?? null);
    setLoading(false);
  }
  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function startEnroll() {
    setMsg({});
    setBusy(true);
    // Clean up any half-finished (unverified) factors first.
    const { data: list } = await supabase.auth.mfa.listFactors();
    for (const f of list?.all ?? []) {
      if (f.factor_type === "totp" && String(f.status) === "unverified") {
        await supabase.auth.mfa.unenroll({ factorId: f.id });
      }
    }
    const { data, error } = await supabase.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: "Authenticator",
    });
    setBusy(false);
    if (error || !data) {
      setMsg({ error: error?.message ?? "Could not start enrollment." });
      return;
    }
    setEnroll({ id: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
  }

  async function verifyEnroll() {
    if (!enroll) return;
    setMsg({});
    setBusy(true);
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: enroll.id, code });
    setBusy(false);
    if (error) {
      setMsg({ error: "Invalid code. Please try again." });
      return;
    }
    setEnroll(null);
    setCode("");
    setMsg({ ok: "Two-factor authentication is now enabled." });
    refresh();
  }

  async function disable() {
    if (!factorId) return;
    if (!window.confirm("Disable two-factor authentication for this admin account?")) return;
    setBusy(true);
    await supabase.auth.mfa.unenroll({ factorId });
    setBusy(false);
    setMsg({ ok: "Two-factor authentication disabled." });
    refresh();
  }

  if (loading) {
    return (
      <div className="pt-card">
        <p className="pt-muted">Loading…</p>
      </div>
    );
  }

  return (
    <div className="pt-card" style={{ maxWidth: 520 }}>
      <h2 className="pt-h2">Two-factor authentication</h2>
      {enabled ? (
        <>
          <p className="pt-ok">Enabled ✓ — you’ll enter a 6-digit code at sign-in.</p>
          <button className="pt-btn pt-danger" onClick={disable} disabled={busy} style={{ marginTop: 12 }}>
            Disable
          </button>
        </>
      ) : enroll ? (
        <>
          <p className="pt-muted">
            Scan this QR code with an authenticator app (Google Authenticator, Authy, 1Password…),
            then enter the 6-digit code it shows.
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={enroll.qr} alt="QR code" style={{ margin: "12px 0", width: 180, height: 180 }} />
          <p className="pt-muted">
            Can’t scan? Enter this key manually: <code className="pt-code">{enroll.secret}</code>
          </p>
          <div className="pt-form" style={{ marginTop: 10 }}>
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="123456"
              value={code}
              onChange={(e) => setCode(toHalfWidthDigits(e.target.value))}
            />
            <button
              className="pt-btn primary"
              onClick={verifyEnroll}
              disabled={busy || code.length < 6}
              style={{ marginTop: 10 }}
            >
              {busy ? "Verifying…" : "Verify & enable"}
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="pt-muted">Add a second step at sign-in using an authenticator app.</p>
          <button className="pt-btn primary" onClick={startEnroll} disabled={busy} style={{ marginTop: 12 }}>
            {busy ? "…" : "Enable two-factor authentication"}
          </button>
        </>
      )}
      {msg.error ? <p className="pt-err" style={{ marginTop: 10 }}>{msg.error}</p> : null}
      {msg.ok ? <p className="pt-ok" style={{ marginTop: 10 }}>{msg.ok}</p> : null}
    </div>
  );
}
