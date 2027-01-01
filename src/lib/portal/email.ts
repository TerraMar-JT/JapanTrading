import "server-only";

// Minimal Resend sender (REST, no SDK dependency). Returns ok/error, never throws.
export async function sendEmail(
  to: string[],
  subject: string,
  text: string,
  html?: string
): Promise<{ ok: boolean; error?: string }> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.PORTAL_FROM_EMAIL;
  if (!key || !from) return { ok: false, error: "Email is not configured (RESEND_API_KEY / PORTAL_FROM_EMAIL)." };
  if (!to.length) return { ok: false, error: "No recipients." };
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject, text, ...(html ? { html } : {}) }),
    });
    if (!res.ok) return { ok: false, error: `Resend ${res.status}: ${await res.text()}` };
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}
