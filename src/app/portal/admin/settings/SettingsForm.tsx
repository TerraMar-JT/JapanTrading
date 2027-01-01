"use client";

import { useActionState } from "react";
import { saveDropdowns } from "./actions";
import type { Dropdowns } from "@/lib/portal/db";

export default function SettingsForm({ initial }: { initial: Dropdowns }) {
  const [state, action, pending] = useActionState(saveDropdowns, null);
  return (
    <form action={action} className="pt-card">
      <h2 className="pt-h2">Dropdown options</h2>
      <p className="pt-muted" style={{ marginBottom: 14 }}>
        One item per line. These populate Origin, Product and Destination Port when you add
        shipments.
      </p>
      <div className="pt-cols3">
        <label className="pt-field">
          Origin (countries)
          <textarea name="origin" rows={8} defaultValue={initial.origin.join("\n")} />
        </label>
        <label className="pt-field">
          Product
          <textarea name="product" rows={8} defaultValue={initial.product.join("\n")} />
        </label>
        <label className="pt-field">
          Destination Port
          <textarea name="destination" rows={8} defaultValue={initial.destination.join("\n")} />
        </label>
      </div>
      <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 14 }}>
        <button className="pt-btn primary" type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </button>
        {state?.ok ? <span className="pt-ok">Saved ✓</span> : null}
        {state?.error ? <span className="pt-err">{state.error}</span> : null}
      </div>
    </form>
  );
}
