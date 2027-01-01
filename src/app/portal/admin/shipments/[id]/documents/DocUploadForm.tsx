"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { createSignedUpload, confirmUpload, saveDocName } from "./actions";

export default function DocUploadForm({
  shipmentId,
  docKey,
  other,
  currentName,
}: {
  shipmentId: string;
  docKey: string;
  other: boolean;
  currentName?: string;
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(currentName ?? "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok?: boolean; error?: string }>({});

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg({});
    setBusy(true);
    try {
      const file = fileRef.current?.files?.[0];
      if (!file) {
        if (other) {
          const r = await saveDocName(shipmentId, docKey, name);
          setMsg(r ?? {});
          router.refresh();
        } else {
          setMsg({ error: "Choose a file to upload." });
        }
        return;
      }
      const sig = await createSignedUpload(shipmentId, docKey);
      if (sig.error || !sig.path || !sig.token) {
        setMsg({ error: sig.error ?? "Could not prepare the upload." });
        return;
      }
      const supabase = createClient();
      const { error: upErr } = await supabase.storage
        .from("documents")
        .uploadToSignedUrl(sig.path, sig.token, file);
      if (upErr) {
        setMsg({ error: "Upload failed: " + upErr.message });
        return;
      }
      const res = await confirmUpload(shipmentId, docKey, file.name, name);
      if (res?.error) {
        setMsg({ error: res.error });
        return;
      }
      if (fileRef.current) fileRef.current.value = "";
      setMsg({ ok: true });
      router.refresh();
    } catch (err) {
      setMsg({ error: err instanceof Error ? err.message : String(err) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="pt-fileform">
      {other ? (
        <input
          className="pt-inp-sm"
          placeholder="Document name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      ) : null}
      <input type="file" name="file" ref={fileRef} />
      <button className="pt-btn" type="submit" disabled={busy}>
        {busy ? "Saving…" : "Save"}
      </button>
      {msg.error ? <span className="pt-err">{msg.error}</span> : null}
      {msg.ok ? <span className="pt-ok">Saved ✓</span> : null}
    </form>
  );
}
