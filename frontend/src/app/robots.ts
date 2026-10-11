
import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = "https://qr-menus.ir";

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/admin/",
          "/dashboard/",
          "/b/",
          "/account/",
          "/settings/",
          "/notifications/",
          "/debug/",
          "/secret-login-2026/",
          "/pending/",
          "/onboarding/",
          "/billing/",
          "/businesses/",
          "/subscription/",
          "/login",
          "/register",
          "/m/",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
