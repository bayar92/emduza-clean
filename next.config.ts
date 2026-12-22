import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // The default list goes up to 3840px. Resizing the 6000×4000 camera photos
    // to that size took the server from ~200MB to 800MB of RAM and got it
    // killed on Railway. 1920px is as wide as anything on the site is shown.
    deviceSizes: [640, 828, 1200, 1920],
  },
  experimental: {
    // proxy.ts runs on every /api/* request (it is what guards the admin
    // endpoints), and while a proxy is in front Next buffers the request body
    // only up to this limit — the default is 10MB and anything beyond is cut
    // off, which broke every upload bigger than that (the route then fails to
    // parse the truncated multipart body).
    //
    // Keep it just above the largest upload the routes accept: videos are
    // capped at 500MB in utils/fileValidation.ts (documents at 100MB, images
    // at 10MB). The route-level checks remain what rejects oversized files.
    proxyClientMaxBodySize: "520mb",
  },
};

export default nextConfig;
