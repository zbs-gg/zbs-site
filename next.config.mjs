/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false, // R3F + StrictMode double-mounts WebGL contexts; off for perf
  async rewrites() {
    return [
      // /lab serves the standalone Memory & Context Lab landing (public/lab.html)
      { source: "/lab", destination: "/lab.html" },
      // PostHog reverse proxy — reduces interception by ad blockers
      { source: "/ingest/static/:path*", destination: "https://us-assets.i.posthog.com/static/:path*" },
      { source: "/ingest/array/:path*", destination: "https://us-assets.i.posthog.com/array/:path*" },
      { source: "/ingest/:path*", destination: "https://us.i.posthog.com/:path*" },
    ];
  },
  skipTrailingSlashRedirect: true,
};

export default nextConfig;
