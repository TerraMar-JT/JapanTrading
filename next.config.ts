import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Allow document uploads (PDFs/scans) through Server Actions.
    serverActions: { bodySizeLimit: "15mb" },
  },
};

export default nextConfig;
