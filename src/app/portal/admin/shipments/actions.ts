"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/portal/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export type ShipmentFormState = { error?: string } | null;

function readFields(formData: FormData) {
  const get = (k: string) => {
    const v = String(formData.get(k) ?? "").trim();
    return v || null;
  };
  return {
    client_id: get("client_id"),
    po_no: get("po_no"),
    jt_no: get("jt_no"),
    bl_no: get("bl_no"),
    product: get("product"),
    origin: get("origin"),
    destination: get("destination"),
    eta: get("eta"),
    status: get("status") ?? "before_departure",
  };
}

export async function createShipment(
  _prev: ShipmentFormState,
  formData: FormData
): Promise<ShipmentFormState> {
  await requireAdmin();
  const f = readFields(formData);
  if (!f.client_id) return { error: "Select a client." };
  if (!f.jt_no) return { error: "JT No. is required." };
  try {
    const admin = createAdminClient();
    const { error } = await admin.from("shipments").insert(f);
    if (error) return { error: error.message };
  } catch {
    return { error: "Could not create the shipment." };
  }
  revalidatePath("/portal/admin/shipments");
  redirect("/portal/admin/shipments");
}

export async function updateShipment(
  id: string,
  _prev: ShipmentFormState,
  formData: FormData
): Promise<ShipmentFormState> {
  await requireAdmin();
  const f = readFields(formData);
  if (!f.client_id) return { error: "Select a client." };
  if (!f.jt_no) return { error: "JT No. is required." };
  try {
    const admin = createAdminClient();
    const { error } = await admin.from("shipments").update(f).eq("id", id);
    if (error) return { error: error.message };
  } catch {
    return { error: "Could not update the shipment." };
  }
  revalidatePath("/portal/admin/shipments");
  redirect("/portal/admin/shipments");
}

export async function deleteShipment(id: string) {
  await requireAdmin();
  const admin = createAdminClient();
  await admin.from("shipments").delete().eq("id", id);
  revalidatePath("/portal/admin/shipments");
  redirect("/portal/admin/shipments");
}
