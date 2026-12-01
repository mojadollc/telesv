import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { getPaginationParams, buildPaginationMeta } from "@/lib/api";

const pageSchema = z.object({
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
  title: z.string().min(1).max(200),
  content: z.any(),
  metaTitle: z.string().max(200).optional().or(z.literal("")),
  metaDesc: z.string().max(500).optional().or(z.literal("")),
  ogImage: z.string().url().optional().or(z.literal("")),
  published: z.boolean().optional(),
  showInNav: z.boolean().optional(),
  sortOrder: z.number().optional(),
});

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const session = await getApiSession();
  const isAdmin = session && can(session.role, "cms:read");

  const { page, pageSize, skip } = getPaginationParams(searchParams);
  const where = isAdmin ? {} : { published: true };

  const [pages, total] = await Promise.all([
    prisma.page.findMany({
      where,
      orderBy: { sortOrder: "asc" },
      skip,
      take: pageSize,
      select: {
        id: true, slug: true, title: true, published: true,
        metaTitle: true, showInNav: true, sortOrder: true,
        publishedAt: true, updatedAt: true,
      },
    }),
    prisma.page.count({ where }),
  ]);

  return apiSuccess({ pages, meta: buildPaginationMeta(total, page, pageSize) });
}

export async function POST(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return apiError("Unauthorized", 401);
  if (!can(session.role, "cms:create")) return apiError("Forbidden", 403);

  const body = await req.json().catch(() => null);
  if (!body) return apiError("Invalid request body", 400);

  const parsed = pageSchema.safeParse(body);
  if (!parsed.success) return apiValidationError(parsed.error);

  const existing = await prisma.page.findUnique({ where: { slug: parsed.data.slug } });
  if (existing) return apiError("A page with this slug already exists.", 409);

  const p = await prisma.page.create({
    data: {
      ...parsed.data,
      content: parsed.data.content ?? {},
      publishedAt: parsed.data.published ? new Date() : null,
    },
  });

  return apiSuccess(p, 201);
}
