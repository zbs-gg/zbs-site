/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false, // R3F + StrictMode double-mounts WebGL contexts; off for perf
  async redirects() {
    return [
      { source: "/pulse", destination: "/", permanent: false },
      { source: "/bench", destination: "/", permanent: false },
      { source: "/preview", destination: "/", permanent: false },
      { source: "/cartographer", destination: "/", permanent: false },
      { source: "/app", destination: "/", permanent: false },
      { source: "/lab", destination: "/", permanent: false },
      { source: "/lab.html", destination: "/", permanent: false },
    ];
  },
  async rewrites() {
    return [
      // PostHog reverse proxy — reduces interception by ad blockers
      { source: "/ingest/static/:path*", destination: "https://us-assets.i.posthog.com/static/:path*" },
      { source: "/ingest/array/:path*", destination: "https://us-assets.i.posthog.com/array/:path*" },
      { source: "/ingest/:path*", destination: "https://us.i.posthog.com/:path*" },
    ];
  },
  skipTrailingSlashRedirect: true,
};

export default nextConfig;
