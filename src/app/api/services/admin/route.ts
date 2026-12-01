import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";

export async function GET(req: NextRequest) {
  try {
    await requirePermission("services:read");
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") ?? "1");
    const pageSize = 20;
    const search = searchParams.get("search") ?? "";
    const category = searchParams.get("category") ?? "";

    const where = {
      ...(category ? { categoryId: category } : {}),
      ...(search ? { name: { contains: search, mode: "insensitive" as const } } : {}),
    };

    const [services, total] = await Promise.all([
      prisma.service.findMany({
        where,
        include: { category: { select: { name: true } }, packages: { select: { id: true } } },
        orderBy: { sortOrder: "asc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.service.count({ where }),
    ]);

    const categories = await prisma.serviceCategory.findMany({ orderBy: { sortOrder: "asc" } });
    return NextResponse.json({ services, total, categories, page, pageSize });
  } catch (err: any) {
    if (err?.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err?.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requirePermission("services:create");
    const data = await req.json();
    const service = await prisma.service.create({ data });
    return NextResponse.json(service, { status: 201 });
  } catch (err: any) {
    if (err?.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err?.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to create" }, { status: 500 });
  }
}
