import type { NextConfig } from "next";

// Two kinds of build:
// 1. npm run build: for Vercel, or any host that runs Next.js.
// 2. STATIC_SITE=1: plain files in ./out for a college web server or GitHub Pages.
//    BASE_PATH=/java101 if the site is in a subfolder.
//    Don't set these yourself: use `npm run build:college` (see HOSTING.md) or .github/workflows/pages.yml.
const staticSite = process.env.STATIC_SITE === "1";
const basePath = staticSite ? process.env.BASE_PATH || "" : "";

const nextConfig: NextConfig = staticSite
  ? {
      output: "export",
      basePath,
      trailingSlash: true,
      images: { unoptimized: true },
      env: { NEXT_PUBLIC_BASE_PATH: basePath },
    }
  : {
      // Allow the site to be embedded in an iframe (Blackboard, Canvas,
      // Moodle or any other LMS). The content is public course
      // material with no login, so allowing any parent page is safe. To lock it
      // down later, replace `*` with e.g. "'self' https://lms.your-college.edu".
      async headers() {
        return [
          {
            source: "/:path*",
            headers: [{ key: "Content-Security-Policy", value: "frame-ancestors *" }],
          },
        ];
      },
    };
export default nextConfig;
