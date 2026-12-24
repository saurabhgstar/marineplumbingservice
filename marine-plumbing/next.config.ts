import type { NextConfig } from "next";

const config: NextConfig = {
  // The old WordPress site used trailing slashes. Keeping them means every indexed URL stays the same.
  trailingSlash: true,
  poweredByHeader: false,
  serverExternalPackages: ["mysql2", "sharp", "nodemailer"],
  images: {
    // Photos not yet copied over are read from the old site. See Dashboard > Import.
    remotePatterns: [{ protocol: "https", hostname: "marineplumbingservice.com", pathname: "/wp-content/uploads/**" }],
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
        ],
      },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/images/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000" }] },
    ];
  },
};
export default config;
