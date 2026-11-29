import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://resortexotika.dpdns.org";
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/book", "/track"],
      disallow: ["/admin", "/api/admin"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
