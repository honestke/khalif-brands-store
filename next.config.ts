import type { NextConfig } from "next";

// Photos and videos come from the shop's own Vercel Blob store. Uploads of videos go to Vercel's Blob address.
const files = "https://*.public.blob.vercel-storage.com", upload = "https://vercel.com https://*.vercel.com https://blob.vercel-storage.com https://*.blob.vercel-storage.com";
const csp = [
  "default-src 'self'", "frame-ancestors 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'", `img-src 'self' data: blob: ${files}`, "font-src 'self'", `connect-src 'self' ${upload}`, `media-src 'self' blob: ${files}`,
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  distDir: process.env.NEXT_DIST_DIR || ".next",
  serverExternalPackages: ["@electric-sql/pglite", "@vercel/blob", "pg", "sharp"],
  async redirects() {
    return [{ source: "/catalog", destination: "/shop", permanent: true }, { source: "/checkout", destination: "/cart", permanent: true }];
  },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: csp },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    }];
  },
};
export default nextConfig;
