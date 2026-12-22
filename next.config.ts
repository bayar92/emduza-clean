import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
  deviceSizes: [640, 828, 1200, 1920],
  },
  experimental: {
 proxyClientMaxBodySize: "520mb",
  },
};

export default nextConfig;
