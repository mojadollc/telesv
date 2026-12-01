import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";

const schema = z.object({
  name: z.string().min(2).max(100),
  title: z.string().min(1).max(100),
  department: z.string().max(100).optional().or(z.literal("")),
  bio: z.string().max(1000).optional().or(z.literal("")),
  avatar: z.string().url().optional().or(z.literal("")),
  linkedin: z.string().url().optional().or(z.literal("")),
  email: z.string().email().optional().or(z.literal("")),
  sortOrder: z.number().optional(),
  published: z.boolean().optional(),
});

export async function GET() {
  const session = await getApiSession();
  const where = session && can(session.role, "cms:read") ? {} : { published: true };
  const items = await prisma.teamMember.findMany({
    where, orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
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

  const item = await prisma.teamMember.create({ data: parsed.data });
  return apiSuccess(item, 201);
}
