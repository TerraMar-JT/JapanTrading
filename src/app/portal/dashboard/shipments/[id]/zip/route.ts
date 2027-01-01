import JSZip from "jszip";
import { requireBuyer } from "@/lib/portal/auth";
import { getDocuments, getShipment } from "@/lib/portal/db";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireBuyer();
  const { id } = await params;
  // RLS-scoped: returns the shipment only if it belongs to the buyer's company.
  const shipment = await getShipment(id);
  if (!shipment) return new Response("Not found", { status: 404 });

  const docs = await getDocuments(id);
  const admin = createAdminClient();
  const zip = new JSZip();
  let count = 0;

  await Promise.all(
    Object.values(docs).map(async (d) => {
      if (d.status !== "available" || !d.storage_path) return;
      const { data } = await admin.storage.from("documents").download(d.storage_path);
      if (!data) return;
      const buf = Buffer.from(await data.arrayBuffer());
      zip.file(d.original_filename || `${d.doc_key}`, buf);
      count++;
    })
  );

  if (count === 0) return new Response("No documents available.", { status: 404 });

  const out = await zip.generateAsync({ type: "nodebuffer" });
  const filename = `${shipment.jt_no || "shipment"}-documents.zip`;
  return new Response(new Uint8Array(out), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
