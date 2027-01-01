"use client";

import { useActionState } from "react";
import type { UploadState } from "./actions";

type Action = (prev: UploadState, formData: FormData) => Promise<UploadState>;

export default function DocUploadForm({
  action,
  other,
  currentName,
}: {
  action: Action;
  other: boolean;
  currentName?: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  return (
    <form action={formAction} className="pt-fileform">
      {other ? (
        <input
          name="docname"
          placeholder="Document name"
          defaultValue={currentName ?? ""}
          className="pt-inp-sm"
        />
      ) : null}
      <input type="file" name="file" />
      <button className="pt-btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save"}
      </button>
      {state?.error ? <span className="pt-err">{state.error}</span> : null}
      {state?.ok ? <span className="pt-ok">Saved ✓</span> : null}
    </form>
  );
}
