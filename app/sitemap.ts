export const dynamic = "force-static";
import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url.replace(/\/$/, "");
  const now = new Date();
  return [
    { url: `${base}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/pricing/`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/qr-menu-cafe/`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/qr-menu-restaurant/`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/qr-menu-fastfood/`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
  ];
}
