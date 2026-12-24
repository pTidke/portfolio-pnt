import type { MetadataRoute } from "next";
import { RESUME_URL, SITE_URL } from "@/lib/data";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE_URL }, { url: `${SITE_URL}${RESUME_URL}` }];
}
