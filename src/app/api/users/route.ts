import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { getPaginationParams, buildPaginationMeta } from "@/lib/api";

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return apiError("Unauthorized", 401);
  if (!can(session.role, "users:read")) return apiError("Forbidden", 403);

  const { searchParams } = req.nextUrl;
  const { page, pageSize, skip } = getPaginationParams(searchParams);
  const search = searchParams.get("search") ?? "";
  const role = searchParams.get("role") ?? undefined;

  const where = {
    organizationId: session.organizationId,
    ...(search && {
      OR: [
        { name: { contains: search, mode: "insensitive" as const } },
        { email: { contains: search, mode: "insensitive" as const } },
      ],
    }),
    ...(role && { role: role as any }),
  };

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true, name: true, email: true, role: true, avatar: true,
        active: true, emailVerified: true, lastLogin: true,
        title: true, department: true, createdAt: true,
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: pageSize,
    }),
    prisma.user.count({ where }),
  ]);

  return apiSuccess({ users, meta: buildPaginationMeta(total, page, pageSize) });
}
