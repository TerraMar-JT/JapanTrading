"use client";

import { useMemo } from "react";
import { portalHtml } from "./portalHtml";

// The interactive Client Portal prototype (sample data only) is rendered inside
// an isolated iframe via srcDoc so its self-contained CSS/JS never collide with
// the marketing site's global styles.
function decodeB64Utf8(b64: string): string {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder("utf-8").decode(bytes);
}

export default function ClientPortalPreview() {
  const html = useMemo(() => decodeB64Utf8(portalHtml), []);
  return (
    <iframe
      title="Japan Trading — Client Portal (preview)"
      srcDoc={html}
      style={{ position: "fixed", inset: 0, width: "100vw", height: "100vh", border: 0 }}
    />
  );
}
