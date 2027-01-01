"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/portal/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { defaultName, isOther } from "@/lib/portal/documents";
import type { DocStatus } from "@/lib/portal/db";

const BUCKET = "documents";

export type UploadState = { ok?: boolean; error?: string } | null;

function refresh(shipmentId: string) {
  revalidatePath(`/portal/admin/shipments/${shipmentId}/documents`);
}

// Ensure the private bucket exists (idempotent; safe if it was already created).
async function ensureBucket(admin: ReturnType<typeof createAdminClient>) {
  const { data } = await admin.storage.getBucket(BUCKET);
  if (!data) await admin.storage.createBucket(BUCKET, { public: false });
}

// Upload a file (and, for "Other" slots, set its display name). If no file is
// attached, only the name is updated. Returns a state for inline feedback.
export async function uploadDocument(
  shipmentId: string,
  docKey: string,
  _prev: UploadState,
  formData: FormData
): Promise<UploadState> {
  await requireAdmin();
  const admin = createAdminClient();
  const custom = String(formData.get("docname") ?? "").trim();
  const name = isOther(docKey) ? custom || defaultName(docKey) : defaultName(docKey);
  const file = formData.get("file") as File | null;

  if (file && file.size > 0) {
    try {
      await ensureBucket(admin);
      const path = `${shipmentId}/${docKey}`;
      const bytes = new Uint8Array(await file.arrayBuffer());
      const { error: upErr } = await admin.storage
        .from(BUCKET)
        .upload(path, bytes, { upsert: true, contentType: file.type || "application/octet-stream" });
      if (upErr) return { error: "Upload failed: " + upErr.message };
      const { error: dbErr } = await admin.from("documents").upsert(
        {
          shipment_id: shipmentId,
          doc_key: docKey,
          name,
          storage_path: path,
          original_filename: file.name,
          status: "available" as DocStatus,
          uploaded_at: new Date().toISOString(),
        },
        { onConflict: "shipment_id,doc_key" }
      );
      if (dbErr) return { error: "File stored, but saving the record failed: " + dbErr.message };
    } catch (e) {
      return { error: "Upload error: " + (e instanceof Error ? e.message : String(e)) };
    }
  } else if (isOther(docKey)) {
    // Name-only update / create a placeholder row.
    const { data: existing } = await admin
      .from("documents")
      .select("doc_key")
      .eq("shipment_id", shipmentId)
      .eq("doc_key", docKey)
      .maybeSingle();
    if (existing) {
      await admin.from("documents").update({ name }).eq("shipment_id", shipmentId).eq("doc_key", docKey);
    } else {
      await admin.from("documents").insert({ shipment_id: shipmentId, doc_key: docKey, name, status: "pending" });
    }
  } else {
    return { error: "Choose a file to upload." };
  }
  refresh(shipmentId);
  return { ok: true };
}

export async function setDocStatus(shipmentId: string, docKey: string, status: DocStatus) {
  await requireAdmin();
  const admin = createAdminClient();
  const { data: existing } = await admin
    .from("documents")
    .select("doc_key")
    .eq("shipment_id", shipmentId)
    .eq("doc_key", docKey)
    .maybeSingle();
  if (existing) {
    await admin.from("documents").update({ status }).eq("shipment_id", shipmentId).eq("doc_key", docKey);
  } else {
    await admin
      .from("documents")
      .insert({ shipment_id: shipmentId, doc_key: docKey, name: defaultName(docKey), status });
  }
  refresh(shipmentId);
}

export async function removeDocument(shipmentId: string, docKey: string) {
  await requireAdmin();
  const admin = createAdminClient();
  await admin.storage.from(BUCKET).remove([`${shipmentId}/${docKey}`]);
  await admin
    .from("documents")
    .update({ storage_path: null, original_filename: null, status: "pending", uploaded_at: null })
    .eq("shipment_id", shipmentId)
    .eq("doc_key", docKey);
  refresh(shipmentId);
}
