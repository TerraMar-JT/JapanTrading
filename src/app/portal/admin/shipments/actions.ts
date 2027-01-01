"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { requireAdmin } from "@/lib/portal/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendEmail } from "@/lib/portal/email";

export type ShipmentFormState = { error?: string } | null;

type Fields = ReturnType<typeof readFields>;

// Send the "Revised ETA" email ONLY when a previously-registered ETA date has
// actually changed. Never on first entry, same-date re-save, or a repeat of an
// already-notified ETA. Never throws — a mail failure must not block the save.
async function maybeNotifyEtaChange(
  admin: ReturnType<typeof createAdminClient>,
  shipmentId: string,
  oldEta: string | null,
  lastNotifiedEta: string | null,
  f: Fields
) {
  try {
    const newEta = f.eta;
    if (!oldEta || !newEta) return; // first entry / cleared ETA → no email
    if (newEta === oldEta) return; // same-date re-save → no email
    if (lastNotifiedEta && newEta === lastNotifiedEta) return; // already notified for this ETA

    const { data: emails } = await admin
      .from("client_emails")
      .select("email")
      .eq("client_id", f.client_id);
    const to = (emails ?? []).map((e) => e.email as string).filter(Boolean);
    if (!to.length) return;

    const { data: client } = await admin
      .from("clients")
      .select("name,contact_person")
      .eq("id", f.client_id)
      .maybeSingle();
    const firstName =
      client?.contact_person?.trim().split(/\s+/)[0] || client?.name || "Customer";

    // Link to the Japan Trading home page of the CURRENT environment, where the
    // buyer signs in via the "Client Portal" button. In production this is
    // https://japantrading.co/ ; on the preview it is the preview home page.
    const h = await headers();
    const host = h.get("host");
    const proto = h.get("x-forwarded-proto") || "https";
    const site = host ? `${proto}://${host}` : process.env.NEXT_PUBLIC_SITE_URL || "https://japantrading.co";
    const loginUrl = `${site}/`;

    const subject = `Shipment Update | PO ${f.po_no ?? ""} – Revised ETA`;
    const text = [
      `Dear ${firstName},`,
      ``,
      `This is an automated notification from Japan Trading's Client Portal.`,
      ``,
      `Please be advised that the estimated arrival date of your shipment has been revised.`,
      ``,
      `Product: ${f.product ?? "—"}`,
      `Previous ETA: ${oldEta}`,
      `Revised ETA: ${newEta}`,
      `Destination: ${f.destination ?? "—"}`,
      ``,
      `Please visit your Client Portal to review the shipping documents and the updated ETA.`,
      ``,
      loginUrl,
      ``,
      `Best regards,`,
      `Japan Trading Co., Ltd.`,
    ].join("\n");

    const esc = (s: string) =>
      String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#1a1a1a;line-height:1.6">
<p>Dear ${esc(firstName)},</p>
<p><em>This is an automated notification from Japan Trading&rsquo;s Client Portal.</em></p>
<p>Please be advised that the estimated arrival date of your shipment has been revised.</p>
<p>Product: ${esc(f.product ?? "—")}<br>
Previous ETA: ${esc(oldEta)}<br>
Revised ETA: ${esc(newEta)}<br>
Destination: ${esc(f.destination ?? "—")}</p>
<p>Please visit your Client Portal to review the shipping documents and the updated ETA.</p>
<p><a href="${loginUrl}">${loginUrl}</a></p>
<p>Best regards,<br>Japan Trading Co., Ltd.</p>
</div>`;

    const r = await sendEmail(to, subject, text, html);
    if (r.ok) {
      await admin.from("shipments").update({ last_notified_eta: newEta }).eq("id", shipmentId);
    }
  } catch {
    // swallow — notification must never block the shipment save
  }
}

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
    // Capture the registered ETA before the update so we can detect a real change.
    const { data: existing } = await admin
      .from("shipments")
      .select("eta,last_notified_eta")
      .eq("id", id)
      .maybeSingle();
    const { error } = await admin.from("shipments").update(f).eq("id", id);
    if (error) return { error: error.message };
    // Only notify when the admin confirmed "Yes" in the ETA-change dialog.
    if (String(formData.get("notify") || "") === "yes") {
      await maybeNotifyEtaChange(admin, id, existing?.eta ?? null, existing?.last_notified_eta ?? null, f);
    }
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
