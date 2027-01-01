// The fixed document set every shipment has, plus three admin-named "Other" slots.

// The seven fixed documents, per the project spec (Claude-Prompt.md).
export const FIXED_DOCS = [
  { key: "purchase_order", label: "Purchase Order" },
  { key: "commercial_invoice", label: "Commercial Invoice" },
  { key: "packing_list", label: "Packing List" },
  { key: "bill_of_lading", label: "Bill of Lading" },
  { key: "certificate_of_origin", label: "Certificate of Origin" },
  { key: "phytosanitary_certificate", label: "Phytosanitary Certificate" },
  { key: "certificate_of_analysis", label: "Certificate of Analysis" },
] as const;

export const OTHER_DOCS = [
  { key: "other_1", label: "Other document 1" },
  { key: "other_2", label: "Other document 2" },
  { key: "other_3", label: "Other document 3" },
] as const;

export const DOC_DEFS = [...FIXED_DOCS, ...OTHER_DOCS];

export function isOther(key: string): boolean {
  return key.startsWith("other_");
}

export function defaultName(key: string): string {
  return DOC_DEFS.find((d) => d.key === key)?.label ?? key;
}
