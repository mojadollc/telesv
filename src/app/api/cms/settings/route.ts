import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";

const settingsSchema = z.object({
  key: z.string().min(1).max(100),
  value: z.any(),
});

export async function GET(req: NextRequest) {
  const key = req.nextUrl.searchParams.get("key");
  if (key) {
    const setting = await prisma.siteSettings.findUnique({ where: { key } });
    return apiSuccess(setting?.value ?? null);
  }
  const all = await prisma.siteSettings.findMany({ orderBy: { key: "asc" } });
  return apiSuccess(all);
}

export async function POST(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return apiError("Unauthorized", 401);
  if (!can(session.role, "settings:update")) return apiError("Forbidden", 403);

  const body = await req.json().catch(() => null);
  if (!body) return apiError("Invalid request body", 400);

  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) return apiValidationError(parsed.error);

  const setting = await prisma.siteSettings.upsert({
    where: { key: parsed.data.key },
    update: { value: parsed.data.value },
    create: { key: parsed.data.key, value: parsed.data.value },
  });

  return apiSuccess(setting);
}
