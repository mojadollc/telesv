import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";
import { quotationSchema } from "@/lib/validations/crm";

async function generateQuotationRef(organizationId: string): Promise<string> {
  const count = await prisma.quotation.count({ where: { organizationId } });
  return `QUO-${String(count + 1).padStart(4, "0")}`;
}

export async function GET(req: NextRequest) {
  try {
    const session = await requirePermission("quotations:read");
    const { searchParams } = new URL(req.url);
    const leadId = searchParams.get("leadId");
    const page = parseInt(searchParams.get("page") ?? "1");
    const pageSize = 20;

    const where = {
      organizationId: session.user.organizationId,
      ...(leadId ? { leadId } : {}),
    };

    const [quotations, total] = await Promise.all([
      prisma.quotation.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.quotation.count({ where }),
    ]);

    return NextResponse.json({ quotations, total, page, pageSize });
  } catch (err: any) {
    if (err?.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err?.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requirePermission("quotations:create");
    const body = await req.json();
    const data = quotationSchema.parse(body);

    const subtotal = data.lineItems.reduce((s, i) => s + i.total, 0);
    const total = subtotal + (subtotal * data.tax) / 100;
    const refNumber = await generateQuotationRef(session.user.organizationId);

    const quotation = await prisma.quotation.create({
      data: {
        organizationId: session.user.organizationId,
        leadId: data.leadId || null,
        refNumber,
        title: data.title,
        lineItems: data.lineItems,
        subtotal,
        tax: data.tax,
        total,
        currency: data.currency,
        status: data.status,
        validUntil: data.validUntil ? new Date(data.validUntil) : null,
        notes: data.notes,
        createdById: session.user.id,
      },
    });

    if (data.leadId) {
      await prisma.leadActivity.create({
        data: {
          leadId: data.leadId,
          userId: session.user.id,
          type: "QUOTATION_SENT",
          title: "Quotation created",
          body: `Quotation ${refNumber} created — Total: ${data.currency} ${total.toFixed(2)}`,
        },
      });
    }

    return NextResponse.json(quotation, { status: 201 });
  } catch (err: any) {
    if (err?.name === "ZodError") return NextResponse.json({ error: "Validation failed", issues: err.issues }, { status: 400 });
    if (err?.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err?.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to create quotation" }, { status: 500 });
  }
}
