import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/portal/auth";
import { getDocuments, getShipment } from "@/lib/portal/db";
import { createAdminClient } from "@/lib/supabase/admin";
import { DOC_DEFS, isOther } from "@/lib/portal/documents";
import { setDocStatus, removeDocument } from "./actions";
import DocUploadForm from "./DocUploadForm";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<string, string> = {
  available: "Available",
  pending: "Pending",
  na: "N/A",
};

export default async function AdminDocuments({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const [shipment, docs] = await Promise.all([getShipment(id), getDocuments(id)]);
  if (!shipment) notFound();

  // One short-lived signed link per uploaded file; the download link is derived
  // by appending &download (avoids a second round-trip per document).
  const admin = createAdminClient();
  const viewUrl: Record<string, string> = {};
  const downloadUrl: Record<string, string> = {};
  await Promise.all(
    DOC_DEFS.map(async (def) => {
      const row = docs[def.key];
      if (!row?.storage_path) return;
      const { data } = await admin.storage.from("documents").createSignedUrl(row.storage_path, 3600);
      if (data?.signedUrl) {
        viewUrl[def.key] = data.signedUrl;
        downloadUrl[def.key] =
          data.signedUrl + "&download=" + encodeURIComponent(row.original_filename ?? "document");
      }
    })
  );

  return (
    <main className="pt-main">
      <div className="pt-nav" style={{ marginBottom: 6 }}>
        <div>
          <h1 className="pt-title">Documents</h1>
          <p className="pt-muted">
            {shipment.client_name} · {shipment.po_no ?? "—"} / {shipment.jt_no}
          </p>
        </div>
        <Link className="pt-btn" href={`/portal/admin/shipments/${id}`}>← Shipment</Link>
      </div>

      <div className="pt-card">
        <table className="pt-table pt-docs">
          <thead>
            <tr>
              <th>Document</th>
              <th>Status</th>
              <th>File</th>
              <th>Upload / update</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {DOC_DEFS.map((def) => {
              const row = docs[def.key];
              const status = row?.status ?? "pending";
              const markNa = setDocStatus.bind(null, id, def.key, "na");
              const markPending = setDocStatus.bind(null, id, def.key, "pending");
              const remove = removeDocument.bind(null, id, def.key);
              return (
                <tr key={def.key}>
                  <td style={{ minWidth: 150 }}>
                    {isOther(def.key) ? (
                      <span className="pt-muted">{row?.name ?? def.label}</span>
                    ) : (
                      def.label
                    )}
                  </td>
                  <td>
                    <span className={`pt-badge doc-${status}`}>{STATUS_LABEL[status]}</span>
                  </td>
                  <td>
                    {row?.original_filename ? (
                      <>
                        {viewUrl[def.key] ? (
                          <a href={viewUrl[def.key]} target="_blank" rel="noopener noreferrer">
                            {row.original_filename}
                          </a>
                        ) : (
                          row.original_filename
                        )}
                        <br />
                        <span className="pt-muted">
                          {row.uploaded_at ? row.uploaded_at.slice(0, 10) : ""}
                          {downloadUrl[def.key] ? (
                            <>
                              {" · "}
                              <a href={downloadUrl[def.key]}>Download</a>
                            </>
                          ) : null}
                        </span>
                      </>
                    ) : (
                      <span className="pt-muted">—</span>
                    )}
                  </td>
                  <td>
                    <DocUploadForm
                      key={row?.storage_path ? "has" : "none"}
                      shipmentId={id}
                      docKey={def.key}
                      other={isOther(def.key)}
                      currentName={row?.name && row.name !== def.label ? row.name : ""}
                    />
                  </td>
                  <td>
                    <div className="pt-actions">
                      {row?.storage_path ? (
                        // A file is attached → it is Available; N/A does not apply.
                        <form action={remove} className="pt-inline">
                          <button className="pt-btn pt-danger" type="submit">Remove</button>
                        </form>
                      ) : status === "na" ? (
                        <form action={markPending} className="pt-inline">
                          <button className="pt-btn" type="submit">Clear N/A</button>
                        </form>
                      ) : (
                        <form action={markNa} className="pt-inline">
                          <button className="pt-btn" type="submit">Mark N/A</button>
                        </form>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="pt-muted" style={{ marginTop: 14 }}>
          “Other” rows need a name before uploading. Buyers see only documents marked Available.
        </p>
      </div>
    </main>
  );
}
