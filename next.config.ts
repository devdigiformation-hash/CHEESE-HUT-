import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    unoptimized: true,
  },
  serverExternalPackages: ["exceljs", "pg", "node:sqlite"],
};

export default nextConfig;
