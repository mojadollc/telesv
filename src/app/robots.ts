import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/home", "/about", "/services", "/partners", "/solar", "/events", "/talent", "/careers", "/contact", "/privacy", "/terms"],
        disallow: ["/dashboard", "/api", "/login", "/register", "/forgot-password", "/reset-password"],
      },
    ],
    sitemap: "https://telecntrx.payroo.xyz/sitemap.xml",
  };
}
