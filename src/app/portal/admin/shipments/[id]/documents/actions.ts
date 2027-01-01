"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/portal/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { defaultName, isOther } from "@/lib/portal/documents";
import type { DocStatus } from "@/lib/portal/db";

const BUCKET = "documents";

function refresh(shipmentId: string) {
  revalidatePath(`/portal/admin/shipments/${shipmentId}/documents`);
}

// Upload a file (and, for "Other" slots, set its display name). If no file is
// attached, only the name is updated.
export async function uploadDocument(shipmentId: string, docKey: string, formData: FormData) {
  await requireAdmin();
  const admin = createAdminClient();
  const custom = String(formData.get("docname") ?? "").trim();
  const name = isOther(docKey) ? custom || defaultName(docKey) : defaultName(docKey);
  const file = formData.get("file") as File | null;

  if (file && file.size > 0) {
    const path = `${shipmentId}/${docKey}`;
    const bytes = new Uint8Array(await file.arrayBuffer());
    const { error: upErr } = await admin.storage
      .from(BUCKET)
      .upload(path, bytes, { upsert: true, contentType: file.type || "application/octet-stream" });
    if (!upErr) {
      await admin.from("documents").upsert(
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
    }
  } else {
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
  }
  refresh(shipmentId);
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
