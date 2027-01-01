"use client";

import { useActionState, useRef } from "react";
import type { ClientOption, Dropdowns, ShipmentRow } from "@/lib/portal/db";
import type { ShipmentFormState } from "./actions";

type Action = (prev: ShipmentFormState, formData: FormData) => Promise<ShipmentFormState>;

const STATUS: { value: string; label: string }[] = [
  { value: "before_departure", label: "Before Departure" },
  { value: "in_transit", label: "In Transit" },
  { value: "arrived", label: "Arrived" },
];

function Select({
  name,
  label,
  options,
  current,
  placeholder,
}: {
  name: string;
  label: string;
  options: string[];
  current?: string | null;
  placeholder: string;
}) {
  // Keep the stored value selectable even if it is no longer in the dropdown list.
  const opts = current && !options.includes(current) ? [current, ...options] : options;
  return (
    <label>
      {label}
      <select name={name} defaultValue={current ?? ""}>
        <option value="">{placeholder}</option>
        {opts.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function ShipmentForm({
  action,
  clients,
  dropdowns,
  initial,
  submitLabel,
}: {
  action: Action;
  clients: ClientOption[];
  dropdowns: Dropdowns;
  initial?: ShipmentRow | null;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const notifyRef = useRef<HTMLInputElement>(null);

  // When a previously-set ETA is changed, ask the admin whether to email the buyer.
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    const newEta = (e.currentTarget.elements.namedItem("eta") as HTMLInputElement)?.value || "";
    const oldEta = initial?.eta || "";
    let notify = "no";
    if (oldEta && newEta && newEta !== oldEta) {
      notify = window.confirm(
        "The ETA has changed.\n\nSend an automatic ETA-update email to this buyer’s notification addresses?\n\nOK = Yes, send   /   Cancel = No, don’t send"
      )
        ? "yes"
        : "no";
    }
    if (notifyRef.current) notifyRef.current.value = notify;
  }

  return (
    <form action={formAction} onSubmit={handleSubmit} className="pt-card pt-form">
      <input type="hidden" name="notify" ref={notifyRef} defaultValue="no" />
      <div className="row2">
        <label>
          Client
          <select name="client_id" defaultValue={initial?.client_id ?? ""} required>
            <option value="">Select a company…</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Status
          <select name="status" defaultValue={initial?.status ?? "before_departure"}>
            {STATUS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="row2">
        <label>
          PO No.
          <input name="po_no" defaultValue={initial?.po_no ?? ""} />
        </label>
        <label>
          JT No.
          <input name="jt_no" defaultValue={initial?.jt_no ?? ""} required />
        </label>
      </div>

      <div className="row2">
        <label>
          B/L No.
          <input name="bl_no" defaultValue={initial?.bl_no ?? ""} />
        </label>
        <Select
          name="product"
          label="Product"
          options={dropdowns.product}
          current={initial?.product}
          placeholder="Select a product…"
        />
      </div>

      <div className="row2">
        <Select
          name="origin"
          label="Origin"
          options={dropdowns.origin}
          current={initial?.origin}
          placeholder="Select origin…"
        />
        <Select
          name="destination"
          label="Destination Port"
          options={dropdowns.destination}
          current={initial?.destination}
          placeholder="Select destination port…"
        />
      </div>

      <div className="row2">
        <label>
          ETA
          <input type="date" name="eta" defaultValue={initial?.eta ?? ""} />
        </label>
        <span />
      </div>

      {state?.error ? <p className="pt-err">{state.error}</p> : null}
      <button className="pt-btn primary" type="submit" disabled={pending}>
        {pending ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
