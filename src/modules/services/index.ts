/**
 * Services Module – BPO Services Marketplace
 * Phase 03
 */

import { prisma } from "@/lib/prisma";
import { PricingType } from "@prisma/client";

export const PRICING_LABELS: Record<PricingType, string> = {
  FIXED: "Fixed Price",
  STARTING: "Starting From",
  CUSTOM: "Custom Quote",
  CONTACT: "Contact for Pricing",
};

export const INDUSTRIES = [
  "E-commerce", "Financial Services", "Healthcare", "Insurance",
  "Legal", "Logistics", "Manufacturing", "Marketing & Advertising",
  "Real Estate", "Retail", "SaaS / Technology", "Telecommunications",
  "Travel & Hospitality", "Education", "Government", "Other",
];

export const TEAM_SIZES = [
  "1–5", "6–10", "11–25", "26–50", "51–100", "100+",
];

export async function getServiceCatalog(search?: string, categorySlug?: string) {
  const [categories, services] = await Promise.all([
    prisma.serviceCategory.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.service.findMany({
      where: {
        active: true,
        ...(categorySlug ? { category: { slug: categorySlug } } : {}),
        ...(search ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
          ],
        } : {}),
      },
      include: { category: true, packages: { where: { active: true }, orderBy: { sortOrder: "asc" } } },
      orderBy: { sortOrder: "asc" },
    }),
  ]);
  return { categories, services };
}

export async function getServiceBySlug(slug: string) {
  return prisma.service.findUnique({
    where: { slug, active: true },
    include: {
      category: true,
      packages: { where: { active: true }, orderBy: { sortOrder: "asc" } },
    },
  });
}
