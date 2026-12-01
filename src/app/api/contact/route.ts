import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api";
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit";

const contactSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  company: z.string().max(200).optional().or(z.literal("")),
  phone: z.string().max(30).optional().or(z.literal("")),
  service: z.string().max(100).optional().or(z.literal("")),
  subject: z.string().max(200).optional().or(z.literal("")),
  message: z.string().min(10).max(5000),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  if (!rateLimit(getRateLimitKey(ip, "contact"), 5, 60 * 60 * 1000)) {
    return apiError("Too many submissions. Please try again later.", 429);
  }

  const body = await req.json().catch(() => null);
  if (!body) return apiError("Invalid request body", 400);

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) return apiValidationError(parsed.error);

  await prisma.contactSubmission.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      company: parsed.data.company || null,
      phone: parsed.data.phone || null,
      service: parsed.data.service || null,
      subject: parsed.data.subject || null,
      message: parsed.data.message,
    },
  });

  return apiSuccess({ message: "Your message has been received. We'll be in touch shortly." }, 201);
}
