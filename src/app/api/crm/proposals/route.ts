import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";
import { proposalSchema } from "@/lib/validations/crm";

export async function GET(req: NextRequest) {
  try {
    const session = await requirePermission("proposals:read");
    const { searchParams } = new URL(req.url);
    const leadId = searchParams.get("leadId");
    const page = parseInt(searchParams.get("page") ?? "1");
    const pageSize = 20;

    const where = {
      organizationId: session.user.organizationId,
      ...(leadId ? { leadId } : {}),
    };

    const [proposals, total] = await Promise.all([
      prisma.proposal.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.proposal.count({ where }),
    ]);

    return NextResponse.json({ proposals, total, page, pageSize });
  } catch (err: any) {
    if (err?.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err?.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requirePermission("proposals:create");
    const body = await req.json();
    const data = proposalSchema.parse(body);

    const proposal = await prisma.proposal.create({
      data: {
        organizationId: session.user.organizationId,
        leadId: data.leadId || null,
        clientId: data.clientId || null,
        title: data.title,
        value: data.value,
        description: data.description,
        status: data.status,
        validUntil: data.validUntil ? new Date(data.validUntil) : null,
        createdById: session.user.id,
      },
    });

    if (data.leadId) {
      await prisma.leadActivity.create({
        data: {
          leadId: data.leadId,
          userId: session.user.id,
          type: "PROPOSAL_SENT",
          title: "Proposal created",
          body: `Proposal "${data.title}" created`,
        },
      });
    }

    return NextResponse.json(proposal, { status: 201 });
  } catch (err: any) {
    if (err?.name === "ZodError") return NextResponse.json({ error: "Validation failed", issues: err.issues }, { status: 400 });
    if (err?.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err?.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to create proposal" }, { status: 500 });
  }
}
