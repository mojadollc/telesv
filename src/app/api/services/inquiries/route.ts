import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serviceInquirySchema } from "@/lib/validations/services";
import { ClientStatus } from "@prisma/client";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = serviceInquirySchema.parse(body);

    // Get the default org (Telecentrix)
    const org = await prisma.organization.findFirst({ where: { slug: "telecentrix" } });
    if (!org) return NextResponse.json({ error: "Organization not found" }, { status: 500 });

    // Create or find CRM client
    let client = await prisma.client.findFirst({
      where: { organizationId: org.id, email: data.email },
    });

    if (!client) {
      client = await prisma.client.create({
        data: {
          organizationId: org.id,
          companyName: data.companyName,
          industry: data.industry,
          email: data.email,
          phone: data.phone,
          status: ClientStatus.PROSPECT,
          source: "Services Marketplace",
          tags: ["marketplace-inquiry"],
        },
      });

      // Create primary contact
      const [firstName, ...rest] = data.contactPerson.split(" ");
      await prisma.contact.create({
        data: {
          clientId: client.id,
          firstName,
          lastName: rest.join(" ") || "",
          email: data.email,
          phone: data.phone,
          primary: true,
        },
      });
    }

    // Create service inquiry
    const inquiry = await prisma.serviceInquiry.create({
      data: {
        serviceId: data.serviceId || null,
        companyName: data.companyName,
        contactPerson: data.contactPerson,
        email: data.email,
        phone: data.phone,
        industry: data.industry,
        serviceRequested: data.serviceRequested,
        teamSize: data.teamSize,
        requirements: data.requirements,
        preferredStart: data.preferredStart ? new Date(data.preferredStart) : null,
        notes: data.notes,
        crmClientId: client.id,
      },
    });

    return NextResponse.json({ success: true, inquiryId: inquiry.id });
  } catch (err: any) {
    if (err?.name === "ZodError") {
      return NextResponse.json({ error: "Validation failed", issues: err.issues }, { status: 400 });
    }
    console.error("Inquiry error:", err);
    return NextResponse.json({ error: "Failed to submit inquiry" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") ?? "1");
    const pageSize = 20;
    const status = searchParams.get("status");
    const search = searchParams.get("search");

    const where = {
      ...(status ? { status: status as any } : {}),
      ...(search ? {
        OR: [
          { companyName: { contains: search, mode: "insensitive" as const } },
          { email: { contains: search, mode: "insensitive" as const } },
          { contactPerson: { contains: search, mode: "insensitive" as const } },
        ],
      } : {}),
    };

    const [inquiries, total] = await Promise.all([
      prisma.serviceInquiry.findMany({
        where,
        include: { service: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.serviceInquiry.count({ where }),
    ]);

    return NextResponse.json({ inquiries, total, page, pageSize });
  } catch (err) {
    return NextResponse.json({ error: "Failed to fetch inquiries" }, { status: 500 });
  }
}
