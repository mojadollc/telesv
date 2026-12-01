import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError } from "@/lib/api";
import { getApiSession } from "@/lib/session";

// Accepts a URL to a pre-uploaded avatar image
// In production this would handle multipart upload to S3
export async function POST(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return apiError("Unauthorized", 401);

  const body = await req.json().catch(() => null);
  if (!body?.url) return apiError("Avatar URL is required", 400);

  const url = String(body.url).trim();
  if (!url.startsWith("http")) return apiError("Invalid avatar URL", 400);

  await prisma.user.update({
    where: { id: session.userId },
    data: { avatar: url },
  });

  return apiSuccess({ avatar: url });
}

export async function DELETE() {
  const session = await getApiSession();
  if (!session) return apiError("Unauthorized", 401);

  await prisma.user.update({
    where: { id: session.userId },
    data: { avatar: null },
  });

  return apiSuccess({ message: "Avatar removed." });
}
