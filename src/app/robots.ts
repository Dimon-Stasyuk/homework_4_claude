import type { MetadataRoute } from "next";

/** Keeps crawlers from using up the RAWG request limit on searches and pages. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/games?" },
  };
}
