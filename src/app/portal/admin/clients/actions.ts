"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/portal/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendEmail } from "@/lib/portal/email";

export type CreateClientState = { error?: string } | null;

// Buyer invitation email (approved copy). No italic note, per the client.
function inviteEmail(firstName: string, loginId: string) {
  const subject = "Welcome to the Japan Trading Client Portal";
  const text = [
    `Dear ${firstName},`,
    ``,
    `You have been invited to access the Japan Trading Client Portal.`,
    ``,
    `Your Login ID: ${loginId}`,
    ``,
    `For your security, please set your own password when you sign in for the first time.`,
    ``,
    `Your shipping documents are uploaded to the Client Portal, where you can`,
    `preview and download them whenever you need.`,
    ``,
    `To get started, please visit https://japantrading.co/ and click "Client Portal".`,
    ``,
    `Best regards,`,
    `Japan Trading Co., Ltd.`,
  ].join("\n");
  const esc = (s: string) =>
    String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#1a1a1a;line-height:1.6">
<p>Dear ${esc(firstName)},</p>
<p>You have been invited to access the Japan Trading Client Portal.</p>
<p><strong>Your Login ID: ${esc(loginId)}</strong></p>
<p>For your security, please set your own password when you sign in for the first time.</p>
<p>Your shipping documents are uploaded to the Client Portal, where you can preview and download them whenever you need.</p>
<p>To get started, please visit <a href="https://japantrading.co/">https://japantrading.co/</a> and click &ldquo;Client Portal&rdquo;.</p>
<p>Best regards,<br>Japan Trading Co., Ltd.</p>
</div>`;
  return { subject, text, html };
}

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

  let clientId = "";
  let status = "none";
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

    // Send the invitation email only if the admin confirmed "Yes".
    const doSend = String(formData.get("sendInvite") || "") === "yes";
    let inviteStatus: "none" | "sent" | "skipped" | "failed" = "none";
    if (emails.length) {
      if (doSend) {
        const firstName = contact?.trim().split(/\s+/)[0] || name;
        const { subject, text, html } = inviteEmail(firstName, loginId);
        const r = await sendEmail(emails, subject, text, html);
        inviteStatus = r.ok ? "sent" : "failed";
      } else {
        inviteStatus = "skipped";
      }
    }

    revalidatePath("/portal/admin/clients");
    clientId = client.id;
    status = inviteStatus;
  } catch {
    return { error: "Unexpected error while creating the client." };
  }
  // Show the result on the new client's own page (clear which client it is).
  redirect(`/portal/admin/clients/${clientId}?created=1&invite=${status}`);
}

export type ResendState = { ok?: boolean; error?: string } | null;

// Re-send the invitation email to the client's current notification addresses.
export async function resendInvite(
  clientId: string,
  _prev: ResendState,
  _formData: FormData
): Promise<ResendState> {
  await requireAdmin();
  try {
    const admin = createAdminClient();
    const { data: prof } = await admin
      .from("profiles")
      .select("login_id")
      .eq("client_id", clientId)
      .eq("role", "buyer")
      .maybeSingle();
    const { data: client } = await admin
      .from("clients")
      .select("name,contact_person")
      .eq("id", clientId)
      .maybeSingle();
    const { data: emails } = await admin.from("client_emails").select("email").eq("client_id", clientId);
    const to = (emails ?? []).map((e) => e.email as string).filter(Boolean);
    if (!prof?.login_id) return { error: "This client has no buyer login." };
    if (!to.length) return { error: "Add a notification email first, then resend." };
    const firstName = client?.contact_person?.trim().split(/\s+/)[0] || client?.name || "Customer";
    const { subject, text, html } = inviteEmail(firstName, prof.login_id as string);
    const r = await sendEmail(to, subject, text, html);
    if (!r.ok) return { error: r.error ?? "Could not send the invitation." };
    return { ok: true };
  } catch {
    return { error: "Could not send the invitation." };
  }
}

// Password-reset email (approved copy; states it is an automated notification).
function resetEmail(firstName: string, loginId: string) {
  const subject = "Japan Trading Client Portal – Password Reset";
  const text = [
    `Dear ${firstName},`,
    ``,
    `This is an automated notification from Japan Trading's Client Portal.`,
    ``,
    `Your Client Portal password has been reset. For your security, please set a new`,
    `password the next time you sign in.`,
    ``,
    `Your Login ID: ${loginId}`,
    ``,
    `To set a new password, please visit https://japantrading.co/, click "Client Portal",`,
    `then choose "First time? Set your password" and enter your Login ID.`,
    ``,
    `Your shipping documents remain available in the Client Portal for preview and download.`,
    ``,
    `Best regards,`,
    `Japan Trading Co., Ltd.`,
  ].join("\n");
  const esc = (s: string) =>
    String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#1a1a1a;line-height:1.6">
<p>Dear ${esc(firstName)},</p>
<p>This is an automated notification from Japan Trading&rsquo;s Client Portal.</p>
<p>Your Client Portal password has been reset. For your security, please set a new password the next time you sign in.</p>
<p><strong>Your Login ID: ${esc(loginId)}</strong></p>
<p>To set a new password, please visit <a href="https://japantrading.co/">https://japantrading.co/</a>, click &ldquo;Client Portal&rdquo;, then choose &ldquo;First time? Set your password&rdquo; and enter your Login ID.</p>
<p>Your shipping documents remain available in the Client Portal for preview and download.</p>
<p>Best regards,<br>Japan Trading Co., Ltd.</p>
</div>`;
  return { subject, text, html };
}

export type ResetState = { ok?: boolean; error?: string; warn?: string } | null;

// Admin resets a buyer's password: invalidate the current password, flip
// password_set back to false (so the buyer re-sets it via the first-time flow),
// and email the reset notice.
export async function resetPassword(
  clientId: string,
  _prev: ResetState,
  _formData: FormData
): Promise<ResetState> {
  await requireAdmin();
  try {
    const admin = createAdminClient();
    const { data: prof } = await admin
      .from("profiles")
      .select("id,login_id")
      .eq("client_id", clientId)
      .eq("role", "buyer")
      .maybeSingle();
    if (!prof?.id || !prof.login_id) return { error: "This client has no buyer login." };

    // Invalidate the current password with a fresh random one the buyer won't know.
    const { error: uErr } = await admin.auth.admin.updateUserById(prof.id, {
      password: genPassword(),
    });
    if (uErr) return { error: "Could not reset the password. Please try again." };
    await admin.from("profiles").update({ password_set: false }).eq("id", prof.id);

    const { data: client } = await admin
      .from("clients")
      .select("name,contact_person")
      .eq("id", clientId)
      .maybeSingle();
    const { data: emails } = await admin.from("client_emails").select("email").eq("client_id", clientId);
    const to = (emails ?? []).map((e) => e.email as string).filter(Boolean);

    revalidatePath(`/portal/admin/clients/${clientId}`);
    if (!to.length) {
      return { ok: true, warn: "Reset done, but no notification email on file to notify the buyer." };
    }
    const firstName = client?.contact_person?.trim().split(/\s+/)[0] || client?.name || "Customer";
    const { subject, text, html } = resetEmail(firstName, prof.login_id as string);
    const r = await sendEmail(to, subject, text, html);
    return r.ok
      ? { ok: true }
      : { ok: true, warn: "Reset done, but the reset email could not be sent: " + (r.error ?? "") };
  } catch {
    return { error: "Could not reset the password." };
  }
}
