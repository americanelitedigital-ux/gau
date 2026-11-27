import type { NextConfig } from "next";

// The site is built as plain files (HTML, CSS, JS) in the `out` folder,
// so it can be uploaded to the existing Hostinger hosting with no server.
const nextConfig: NextConfig = {
  output: "export",
  // /courses/x -> /courses/x/index.html, which ordinary web hosting serves without extra rules
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
