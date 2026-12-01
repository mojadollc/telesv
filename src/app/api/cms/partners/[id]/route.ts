import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";

type Params = { params: { id: string } };

const schema = z.object({
  name: z.string().min(2).max(200).optional(),
  logo: z.string().url().optional().or(z.literal("")),
  website: z.string().url().optional().or(z.literal("")),
  description: z.string().max(500).optional().or(z.literal("")),
  category: z.string().max(50).optional().or(z.literal("")),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
  sortOrder: z.number().optional(),
});

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await getApiSession();
  if (!session) return apiError("Unauthorized", 401);
  if (!can(session.role, "cms:update")) return apiError("Forbidden", 403);

  const body = await req.json().catch(() => null);
  if (!body) return apiError("Invalid request body", 400);

  const parsed = schema.safeParse(body);
  if (!parsed.success) return apiValidationError(parsed.error);

  const item = await prisma.partner.update({ where: { id: params.id }, data: parsed.data });
  return apiSuccess(item);
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await getApiSession();
  if (!session) return apiError("Unauthorized", 401);
  if (!can(session.role, "cms:delete")) return apiError("Forbidden", 403);

  await prisma.partner.delete({ where: { id: params.id } });
  return apiSuccess({ message: "Deleted." });
}
