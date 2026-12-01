import { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = "https://telecntrx.payroo.xyz";

  const staticPages = [
    { url: `${base}/home`, priority: 1.0, changeFrequency: "weekly" as const },
    { url: `${base}/about`, priority: 0.9, changeFrequency: "monthly" as const },
    { url: `${base}/services`, priority: 0.9, changeFrequency: "weekly" as const },
    { url: `${base}/partners`, priority: 0.7, changeFrequency: "monthly" as const },
    { url: `${base}/solar`, priority: 0.8, changeFrequency: "monthly" as const },
    { url: `${base}/events`, priority: 0.8, changeFrequency: "daily" as const },
    { url: `${base}/talent`, priority: 0.8, changeFrequency: "weekly" as const },
    { url: `${base}/careers`, priority: 0.9, changeFrequency: "daily" as const },
    { url: `${base}/contact`, priority: 0.8, changeFrequency: "monthly" as const },
    { url: `${base}/privacy`, priority: 0.3, changeFrequency: "yearly" as const },
    { url: `${base}/terms`, priority: 0.3, changeFrequency: "yearly" as const },
  ];

  const [jobs, events] = await Promise.all([
    prisma.job.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
    prisma.event.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
  ]).catch(() => [[], []]);

  const jobPages = jobs.map((j) => ({
    url: `${base}/careers/${j.slug}`,
    lastModified: j.updatedAt,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const eventPages = events.map((e) => ({
    url: `${base}/events/${e.slug}`,
    lastModified: e.updatedAt,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [...staticPages, ...jobPages, ...eventPages];
}
