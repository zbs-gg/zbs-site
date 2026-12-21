import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dev", "/pulse", "/bench", "/preview", "/cartographer", "/app"],
    },
    sitemap: "https://zbs.gg/sitemap.xml",
    host: "https://zbs.gg",
  };
}
