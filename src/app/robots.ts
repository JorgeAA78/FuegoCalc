import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/auth/", "/ingresar"],
      },
    ],
    sitemap: "https://fuegocalc.com.ar/sitemap.xml",
    host: "https://fuegocalc.com.ar",
  };
}
