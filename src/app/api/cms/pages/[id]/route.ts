import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";

type Params = { params: { id: string } };

const updateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  content: z.any().optional(),
  metaTitle: z.string().max(200).optional().or(z.literal("")),
  metaDesc: z.string().max(500).optional().or(z.literal("")),
  ogImage: z.string().url().optional().or(z.literal("")),
  published: z.boolean().optional(),
  showInNav: z.boolean().optional(),
  sortOrder: z.number().optional(),
});

export async function GET(_req: NextRequest, { params }: Params) {
  const session = await getApiSession();
  const page = await prisma.page.findUnique({ where: { id: params.id } });
  if (!page) return apiError("Page not found", 404);
  if (!page.published && !(session && can(session.role, "cms:read"))) {
    return apiError("Page not found", 404);
  }
  return apiSuccess(page);
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await getApiSession();
  if (!session) return apiError("Unauthorized", 401);
  if (!can(session.role, "cms:update")) return apiError("Forbidden", 403);

  const body = await req.json().catch(() => null);
  if (!body) return apiError("Invalid request body", 400);

  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return apiValidationError(parsed.error);

  const existing = await prisma.page.findUnique({ where: { id: params.id } });
  if (!existing) return apiError("Page not found", 404);

  const wasPublished = existing.published;
  const nowPublished = parsed.data.published;

  const page = await prisma.page.update({
    where: { id: params.id },
    data: {
      ...parsed.data,
      publishedAt: nowPublished && !wasPublished ? new Date() : existing.publishedAt,
    },
  });

  return apiSuccess(page);
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await getApiSession();
  if (!session) return apiError("Unauthorized", 401);
  if (!can(session.role, "cms:delete")) return apiError("Forbidden", 403);

  await prisma.page.delete({ where: { id: params.id } });
  return apiSuccess({ message: "Page deleted." });
}
