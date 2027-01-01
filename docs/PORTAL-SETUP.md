# Client Portal — Production setup (Phase 2)

The portal lives at **japantrading.co/portal** inside the existing Next.js app.
To make it a real, secure system we need two external services. This is a one-time setup.

Nothing here touches the live marketing site; the portal only goes live when we merge after your review.

---

## 1. Supabase (auth + database + private file storage)

1. Create an account at https://supabase.com and a **new project** (region: Tokyo / ap-northeast-1 recommended).
2. In the project, open **SQL Editor** → paste the contents of
   `supabase/migrations/0001_portal_schema.sql` → **Run**.
   (This creates all tables, the security rules (RLS), and the private `documents` storage bucket.)
3. Create the **first admin user**: Authentication → **Add user** → enter your admin email + a password.
   Then in SQL Editor run (replace the email):
   ```sql
   insert into profiles (id, role, login_id, password_set)
   select id, 'admin', 'ADMIN', true from auth.users where email = 'you@japantrading.co'
   on conflict (id) do update set role = 'admin';
   ```
4. Copy three keys from **Project Settings → API**:
   - `Project URL`           → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key       → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key      → `SUPABASE_SERVICE_ROLE_KEY`  **(secret — keep private)**

## 2. Resend (ETA-change emails)

1. Create an account at https://resend.com.
2. **Verify your sending domain** (japantrading.co) — add the DNS records Resend shows you.
   (Until verified, email only works to your own test inbox.)
3. Create an **API key** → `RESEND_API_KEY` (secret).
4. Decide the from-address, e.g. `Japan Trading <notifications@japantrading.co>` → `PORTAL_FROM_EMAIL`.

## 3. Add the environment variables to Netlify

Netlify → site **japantrading** → **Site configuration → Environment variables** → add:

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | from Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | from Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | from Supabase (secret) |
| `RESEND_API_KEY` | from Resend (secret) |
| `PORTAL_FROM_EMAIL` | `Japan Trading <notifications@notify.japantrading.co>` (your verified domain) |
| `NEXT_PUBLIC_SITE_URL` | `https://japantrading.co` |

> The two **secret** keys (`service_role`, `RESEND_API_KEY`) must only live in Netlify env vars /
> this doc — never in client code and never committed to git.

---

## What Claude builds once the above exists

- Shared login (Login ID + password), session, route protection, admin **MFA (TOTP)**, Forgot Password.
- Invite-only onboarding: admin issues an auto **Login ID** → invite email → buyer sets password on first sign-in → status reflects here.
- Buyer: dashboard (overview + shipments), Shipping Documents with the ship animation, **Preview/Download**, and a server-mediated **ZIP** (Download All) — all behind server-side authorization; one company can never see another's data or files.
- Admin: clients, shipments (with B/L No., Destination Port dropdowns), the 7 fixed docs + 3 named "Other" docs, upload/replace, settings.
- **Automatic ETA email** via Resend, only when a saved ETA date actually changes (de-duplicated; never on first entry or document-only changes; no test sends to real buyers).

Security baseline: per-company data isolation via RLS, server-side authorization on every API, private storage with short-lived signed URLs, secrets kept server-side, admin MFA.
