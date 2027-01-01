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

// Ensure the private bucket exists (idempotent).
async function ensureBucket(admin: ReturnType<typeof createAdminClient>) {
  const { data } = await admin.storage.getBucket(BUCKET);
  if (!data) await admin.storage.createBucket(BUCKET, { public: false });
}

// Step 1: issue a short-lived signed upload URL so the BROWSER can upload the
// file straight to Supabase Storage (bypasses the serverless request-body limit).
export async function createSignedUpload(
  shipmentId: string,
  docKey: string
): Promise<{ path?: string; token?: string; error?: string }> {
  await requireAdmin();
  try {
    const admin = createAdminClient();
    await ensureBucket(admin);
    const path = `${shipmentId}/${docKey}`;
    const { data, error } = await admin.storage
      .from(BUCKET)
      .createSignedUploadUrl(path, { upsert: true });
    if (error || !data) return { error: error?.message ?? "Could not prepare the upload." };
    return { path: data.path, token: data.token };
  } catch (e) {
    return { error: e instanceof Error ? e.message : String(e) };
  }
}

// Step 2: record the uploaded file in the documents table (status → available).
export async function confirmUpload(
  shipmentId: string,
  docKey: string,
  originalFilename: string,
  customName: string
): Promise<UploadState> {
  await requireAdmin();
  try {
    const admin = createAdminClient();
    const name = isOther(docKey) ? customName.trim() || defaultName(docKey) : defaultName(docKey);
    const { error } = await admin.from("documents").upsert(
      {
        shipment_id: shipmentId,
        doc_key: docKey,
        name,
        storage_path: `${shipmentId}/${docKey}`,
        original_filename: originalFilename,
        status: "available" as DocStatus,
        uploaded_at: new Date().toISOString(),
      },
      { onConflict: "shipment_id,doc_key" }
    );
    if (error) return { error: error.message };
    refresh(shipmentId);
    return { ok: true };
  } catch (e) {
    return { error: e instanceof Error ? e.message : String(e) };
  }
}

// Name-only save (for an "Other" slot without a file yet).
export async function saveDocName(
  shipmentId: string,
  docKey: string,
  customName: string
): Promise<UploadState> {
  await requireAdmin();
  const admin = createAdminClient();
  const name = customName.trim() || defaultName(docKey);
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
