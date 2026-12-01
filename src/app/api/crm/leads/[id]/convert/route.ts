import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await requirePermission("leads:convert");

    const lead = await prisma.lead.findUnique({ where: { id: params.id } });
    if (!lead) return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    if (lead.convertedClientId) return NextResponse.json({ error: "Already converted", clientId: lead.convertedClientId }, { status: 409 });

    // Create CRM client
    const client = await prisma.client.create({
      data: {
        organizationId: lead.organizationId,
        companyName: lead.company || `${lead.firstName} ${lead.lastName}`,
        email: lead.email,
        phone: lead.phone,
        industry: undefined,
        status: "ACTIVE",
        source: lead.source,
        assignedToId: lead.assignedToId,
        contractValue: lead.dealValue,
        tags: ["converted-lead"],
      },
    });

    // Create primary contact
    await prisma.contact.create({
      data: {
        clientId: client.id,
        firstName: lead.firstName,
        lastName: lead.lastName,
        email: lead.email,
        phone: lead.phone ?? undefined,
        title: lead.jobTitle ?? undefined,
        primary: true,
      },
    });

    // Mark lead as converted
    await prisma.lead.update({
      where: { id: params.id },
      data: {
        status: "WON",
        convertedAt: new Date(),
        convertedClientId: client.id,
      },
    });

    await prisma.leadActivity.create({
      data: {
        leadId: lead.id,
        userId: session.user.id,
        type: "CONVERTED",
        title: "Lead converted to client",
        body: `Converted to client by ${session.user.name}. Client ID: ${client.id}`,
        metadata: { clientId: client.id },
      },
    });

    return NextResponse.json({ success: true, clientId: client.id });
  } catch (err: any) {
    if (err?.message === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (err?.message === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to convert lead" }, { status: 500 });
  }
}
