import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";

const patchSchema = z.object({
  enabled: z.boolean().optional(),
  provider: z.enum(["openai"]).optional(),
  model: z.string().optional(),
  modulePublic: z.boolean().optional(),
  moduleSales: z.boolean().optional(),
  moduleClient: z.boolean().optional(),
  moduleRecruitment: z.boolean().optional(),
  moduleManagement: z.boolean().optional(),
  maxTokensPerMessage: z.number().int().min(200).max(4000).optional(),
});

export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session || !can(session.role as any, "ai:manage")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const settings = await prisma.aiSetting.findUnique({
    where: { organizationId: session.organizationId },
  });

  // Return defaults if not configured yet
  return NextResponse.json(
    settings ?? {
      enabled: true,
      provider: "openai",
      model: "gpt-4o-mini",
      modulePublic: true,
      moduleSales: true,
      moduleClient: true,
      moduleRecruitment: true,
      moduleManagement: true,
      maxTokensPerMessage: 2000,
    },
  );
}

export async function PATCH(req: NextRequest) {
  const session = await getApiSession();
  if (!session || !can(session.role as any, "ai:manage")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid data" }, { status: 400 });
  }

  const settings = await prisma.aiSetting.upsert({
    where: { organizationId: session.organizationId },
    create: { organizationId: session.organizationId, ...parsed.data },
    update: parsed.data,
  });

  return NextResponse.json(settings);
}
