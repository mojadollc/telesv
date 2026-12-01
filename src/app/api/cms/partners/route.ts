import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";

const schema = z.object({
  name: z.string().min(2).max(200),
  logo: z.string().url().optional().or(z.literal("")),
  website: z.string().url().optional().or(z.literal("")),
  description: z.string().max(500).optional().or(z.literal("")),
  category: z.string().max(50).optional().or(z.literal("")),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
  sortOrder: z.number().optional(),
});

export async function GET(req: NextRequest) {
  const category = req.nextUrl.searchParams.get("category");
  const session = await getApiSession();
  const where: any = session && can(session.role, "cms:read") ? {} : { published: true };
  if (category) where.category = category;

  const items = await prisma.partner.findMany({
    where, orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { name: "asc" }],
  });
  return apiSuccess(items);
}

export async function POST(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return apiError("Unauthorized", 401);
  if (!can(session.role, "cms:create")) return apiError("Forbidden", 403);

  const body = await req.json().catch(() => null);
  if (!body) return apiError("Invalid request body", 400);

  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiValidationError(parsed.error);

  const item = await prisma.partner.create({ data: parsed.data });
  return apiSuccess(item, 201);
}
