import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";
import { can } from "@/lib/rbac";
import { employeeDocumentSchema } from "@/lib/validations/employees";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "employees:read")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const isHR = ["HR_MANAGER", "SUPER_ADMIN", "ADMIN"].includes(session.role);

  const documents = await prisma.employeeDocument.findMany({
    where: { employeeId: params.id, ...(isHR ? {} : { confidential: false }) },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(documents);
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.role, "employees:update")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = employeeDocumentSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const data = parsed.data;

  if (data.confidential && !["HR_MANAGER", "SUPER_ADMIN", "ADMIN"].includes(session.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const doc = await prisma.employeeDocument.create({
    data: {
      employeeId: params.id,
      name: data.name,
      category: data.category as any,
      url: data.url,
      size: data.size,
      mimeType: data.mimeType,
      expiryDate: data.expiryDate ? new Date(data.expiryDate) : undefined,
      confidential: data.confidential,
      notes: data.notes,
      uploadedById: session.userId,
    },
  });

  return NextResponse.json(doc, { status: 201 });
}
