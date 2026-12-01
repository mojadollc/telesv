import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");
  if (!token) return apiError("Missing token", 400);

  const invitation = await prisma.invitation.findUnique({
    where: { token },
    include: { organization: { select: { name: true, slug: true, logo: true } } },
  });

  if (!invitation) return apiError("Invitation not found.", 404);
  if (invitation.acceptedAt) return apiError("This invitation has already been accepted.", 400);
  if (invitation.revokedAt) return apiError("This invitation has been revoked.", 400);
  if (invitation.expiresAt < new Date()) return apiError("This invitation has expired.", 400);

  return apiSuccess({
    email: invitation.email,
    role: invitation.role,
    organization: invitation.organization,
    expiresAt: invitation.expiresAt,
  });
}
