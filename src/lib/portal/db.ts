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
  // Run the three independent reads concurrently (one round-trip instead of three).
  const [clientsRes, emailsRes, profsRes] = await Promise.all([
    supabase.from("clients").select("id,name,country,contact_person").order("name", { ascending: true }),
    supabase.from("client_emails").select("client_id,email"),
    supabase.from("profiles").select("client_id,login_id").eq("role", "buyer"),
  ]);
  const clients = clientsRes.data;
  if (!clients?.length) return [];
  const emails = emailsRes.data;
  const profs = profsRes.data;
  return clients.map((c) => ({
    id: c.id as string,
    name: c.name as string,
    country: (c.country as string) ?? null,
    contact_person: (c.contact_person as string) ?? null,
    emails: (emails ?? []).filter((e) => e.client_id === c.id).map((e) => e.email as string),
    login_id: (profs ?? []).find((p) => p.client_id === c.id)?.login_id ?? null,
  }));
}

export async function getClient(id: string): Promise<ClientRow | null> {
  const supabase = await createClient();
  const [cRes, eRes, pRes] = await Promise.all([
    supabase.from("clients").select("id,name,country,contact_person").eq("id", id).maybeSingle(),
    supabase.from("client_emails").select("email").eq("client_id", id),
    supabase.from("profiles").select("login_id").eq("client_id", id).eq("role", "buyer").maybeSingle(),
  ]);
  const c = cRes.data;
  if (!c) return null;
  const emails = eRes.data;
  const prof = pRes.data;
  return {
    id: c.id as string,
    name: c.name as string,
    country: (c.country as string) ?? null,
    contact_person: (c.contact_person as string) ?? null,
    login_id: (prof?.login_id as string) ?? null,
    emails: (emails ?? []).map((e) => e.email as string),
  };
}

export type ClientOption = { id: string; name: string };

export async function listClientOptions(): Promise<ClientOption[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("clients").select("id,name").order("name", { ascending: true });
  return (data ?? []).map((c) => ({ id: c.id as string, name: c.name as string }));
}

export type ShipmentStatus = "before_departure" | "in_transit" | "arrived";

export type ShipmentRow = {
  id: string;
  client_id: string;
  client_name: string;
  po_no: string | null;
  jt_no: string;
  bl_no: string | null;
  product: string | null;
  origin: string | null;
  destination: string | null;
  eta: string | null;
  status: ShipmentStatus;
};

const SHIPMENT_COLS =
  "id,client_id,po_no,jt_no,bl_no,product,origin,destination,eta,status,clients(name)";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toShipmentRow(s: any): ShipmentRow {
  return {
    id: s.id,
    client_id: s.client_id,
    client_name: s.clients?.name ?? "—",
    po_no: s.po_no ?? null,
    jt_no: s.jt_no,
    bl_no: s.bl_no ?? null,
    product: s.product ?? null,
    origin: s.origin ?? null,
    destination: s.destination ?? null,
    eta: s.eta ?? null,
    status: (s.status ?? "before_departure") as ShipmentStatus,
  };
}

export async function listShipments(): Promise<ShipmentRow[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("shipments")
    .select(SHIPMENT_COLS)
    .order("eta", { ascending: true, nullsFirst: false });
  return (data ?? []).map(toShipmentRow);
}

export async function getShipment(id: string): Promise<ShipmentRow | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("shipments").select(SHIPMENT_COLS).eq("id", id).maybeSingle();
  return data ? toShipmentRow(data) : null;
}

export const STATUS_LABELS: Record<ShipmentStatus, string> = {
  before_departure: "Before Departure",
  in_transit: "In Transit",
  arrived: "Arrived",
};

// The signed-in buyer's own company name (RLS returns only their client row).
export async function getMyClientName(): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("clients").select("name").limit(1).maybeSingle();
  return (data?.name as string) ?? null;
}

export type DocStatus = "available" | "pending" | "na";

export type DocRow = {
  doc_key: string;
  name: string;
  status: DocStatus;
  storage_path: string | null;
  original_filename: string | null;
  uploaded_at: string | null;
};

export async function getDocuments(shipmentId: string): Promise<Record<string, DocRow>> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("documents")
    .select("doc_key,name,status,storage_path,original_filename,uploaded_at")
    .eq("shipment_id", shipmentId);
  const map: Record<string, DocRow> = {};
  for (const d of data ?? []) map[d.doc_key as string] = d as DocRow;
  return map;
}

// All documents grouped by shipment_id → doc_key (for the admin list overview).
export async function getDocumentsByShipment(): Promise<Record<string, Record<string, DocRow>>> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("documents")
    .select("shipment_id,doc_key,name,status,storage_path,original_filename,uploaded_at");
  const map: Record<string, Record<string, DocRow>> = {};
  for (const d of data ?? []) {
    const sid = d.shipment_id as string;
    (map[sid] ??= {})[d.doc_key as string] = d as DocRow;
  }
  return map;
}
