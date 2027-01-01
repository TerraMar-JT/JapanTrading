import { createClient } from "@/lib/supabase/server";

// Read helpers. All reads go through the user's own session client, so Row Level
// Security scopes results automatically (admins see all; buyers see their company).

export type Dropdowns = { origin: string[]; product: string[]; destination: string[] };

export async function getDropdownOptions(): Promise<Dropdowns> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("dropdown_options")
    .select("category,value,sort")
    .order("sort", { ascending: true });
  const out: Dropdowns = { origin: [], product: [], destination: [] };
  for (const r of data ?? []) {
    if (r.category === "origin" || r.category === "product" || r.category === "destination") {
      out[r.category as keyof Dropdowns].push(r.value as string);
    }
  }
  return out;
}

export type ClientRow = {
  id: string;
  name: string;
  country: string | null;
  contact_person: string | null;
  login_id: string | null;
  emails: string[];
};

export async function listClients(): Promise<ClientRow[]> {
  const supabase = await createClient();
  const { data: clients } = await supabase
    .from("clients")
    .select("id,name,country,contact_person")
    .order("name", { ascending: true });
  if (!clients?.length) return [];
  const { data: emails } = await supabase.from("client_emails").select("client_id,email");
  const { data: profs } = await supabase
    .from("profiles")
    .select("client_id,login_id")
    .eq("role", "buyer");
  return clients.map((c) => ({
    id: c.id as string,
    name: c.name as string,
    country: (c.country as string) ?? null,
    contact_person: (c.contact_person as string) ?? null,
    emails: (emails ?? []).filter((e) => e.client_id === c.id).map((e) => e.email as string),
    login_id: (profs ?? []).find((p) => p.client_id === c.id)?.login_id ?? null,
  }));
}
