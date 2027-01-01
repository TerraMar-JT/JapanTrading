"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/portal/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export type CreateClientState = {
  ok?: boolean;
  error?: string;
  name?: string;
  loginId?: string;
  tempPassword?: string;
} | null;

function genLoginId(name: string): string {
  const base = name.replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 6) || "CLIENT";
  const n = Math.floor(100 + Math.random() * 900);
  return `${base}${n}`;
}

function genPassword(): string {
  // No easily-confused characters (0/O, 1/l/I).
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  let s = "";
  for (let i = 0; i < 12; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

export type UpdateClientState = { ok?: boolean; error?: string } | null;

export async function updateClient(
  id: string,
  _prev: UpdateClientState,
  formData: FormData
): Promise<UpdateClientState> {
  await requireAdmin();
  const name = String(formData.get("name") || "").trim();
  if (!name) return { error: "Company name is required." };
  const country = String(formData.get("country") || "").trim() || null;
  const contact = String(formData.get("contact") || "").trim() || null;
  const emails = String(formData.get("emails") || "")
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);
  try {
    const admin = createAdminClient();
    const { error } = await admin
      .from("clients")
      .update({ name, country, contact_person: contact })
      .eq("id", id);
    if (error) return { error: error.message };
    // Replace the notification email list.
    await admin.from("client_emails").delete().eq("client_id", id);
    if (emails.length) {
      await admin.from("client_emails").insert(emails.map((email) => ({ client_id: id, email })));
    }
    revalidatePath("/portal/admin/clients");
    revalidatePath(`/portal/admin/clients/${id}`);
    return { ok: true };
  } catch {
    return { error: "Could not update the client." };
  }
}

export async function createClientAction(
  _prev: CreateClientState,
  formData: FormData
): Promise<CreateClientState> {
  await requireAdmin();
  const name = String(formData.get("name") || "").trim();
  if (!name) return { error: "Company name is required." };
  const country = String(formData.get("country") || "").trim() || null;
  const contact = String(formData.get("contact") || "").trim() || null;
  const emails = String(formData.get("emails") || "")
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);

  try {
    const admin = createAdminClient();

    // Issue a unique Login ID.
    let loginId = genLoginId(name);
    for (let i = 0; i < 6; i++) {
      const { data } = await admin
        .from("profiles")
        .select("id")
        .eq("login_id", loginId)
        .maybeSingle();
      if (!data) break;
      loginId = genLoginId(name);
    }
    const tempPassword = genPassword();

    const { data: client, error: cErr } = await admin
      .from("clients")
      .insert({ name, country, contact_person: contact })
      .select("id")
      .single();
    if (cErr || !client) return { error: "Could not create the company record." };

    if (emails.length) {
      await admin
        .from("client_emails")
        .insert(emails.map((email) => ({ client_id: client.id, email })));
    }

    // Create the buyer's auth user. The email is synthetic (buyers sign in by Login ID).
    const email = `${loginId.toLowerCase()}@portal.japantrading.co`;
    const { data: created, error: uErr } = await admin.auth.admin.createUser({
      email,
      password: tempPassword,
      email_confirm: true,
    });
    if (uErr || !created?.user) {
      return { error: "Could not create the buyer login: " + (uErr?.message ?? "") };
    }

    const { error: pErr } = await admin.from("profiles").insert({
      id: created.user.id,
      role: "buyer",
      client_id: client.id,
      login_id: loginId,
      password_set: false,
    });
    if (pErr) return { error: "Login created but profile link failed: " + pErr.message };

    revalidatePath("/portal/admin/clients");
    return { ok: true, name, loginId, tempPassword };
  } catch {
    return { error: "Unexpected error while creating the client." };
  }
}
