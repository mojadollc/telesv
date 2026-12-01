import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api";
import { registerSchema } from "@/lib/validations/auth";
import { sendVerificationEmail } from "@/lib/email/mailer";
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";
import { AUTH } from "@/config/constants";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  if (!rateLimit(getRateLimitKey(ip, "register"), 5, 60 * 60 * 1000)) {
    return apiError("Too many registration attempts. Try again later.", 429);
  }

  const body = await req.json().catch(() => null);
  if (!body) return apiError("Invalid request body", 400);

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) return apiValidationError(parsed.error);

  const { name, email, password, inviteToken } = parsed.data;
  const normalizedEmail = email.toLowerCase().trim();

  // Check for existing user
  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existing) return apiError("An account with this email already exists.", 409);

  // Validate invite token if provided
  let invitation = null;
  if (inviteToken) {
    invitation = await prisma.invitation.findUnique({
      where: { token: inviteToken },
      include: { organization: true },
    });
    if (!invitation || invitation.acceptedAt || invitation.revokedAt) {
      return apiError("Invalid or expired invitation.", 400);
    }
    if (invitation.expiresAt < new Date()) {
      return apiError("This invitation has expired.", 400);
    }
    if (invitation.email.toLowerCase() !== normalizedEmail) {
      return apiError("This invitation was sent to a different email address.", 400);
    }
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const verificationToken = crypto.randomBytes(32).toString("hex");
  const verificationExpiry = new Date(Date.now() + AUTH.verificationExpiryHours * 60 * 60 * 1000);

  // Determine organization
  const orgId = invitation?.organizationId ?? (
    await prisma.organization.findUnique({ where: { slug: "telecentrix" } })
  )?.id;

  if (!orgId) return apiError("No organization available for registration.", 400);

  const role = invitation?.role ?? "AGENT";

  const user = await prisma.$transaction(async (tx) => {
    const newUser = await tx.user.create({
      data: {
        organizationId: orgId,
        email: normalizedEmail,
        name,
        password: hashedPassword,
        role,
      },
    });

    // Verification token stored in VerificationToken table
    await tx.verificationToken.create({
      data: {
        identifier: normalizedEmail,
        token: verificationToken,
        expires: verificationExpiry,
      },
    });

    // Mark invitation accepted
    if (invitation) {
      await tx.invitation.update({
        where: { id: invitation.id },
        data: { acceptedAt: new Date() },
      });
    }

    await tx.activityLog.create({
      data: {
        userId: newUser.id,
        action: "USER_REGISTERED",
        entity: "User",
        entityId: newUser.id,
        ip,
        userAgent: req.headers.get("user-agent"),
      },
    });

    return newUser;
  });

  // Send verification email (non-blocking)
  sendVerificationEmail(normalizedEmail, name, verificationToken).catch((e) =>
    logger.error("Failed to send verification email", "register", e)
  );

  logger.info(`User registered: ${user.id} (${normalizedEmail})`);
  return apiSuccess({ message: "Account created. Please check your email to verify your account." }, 201);
}
