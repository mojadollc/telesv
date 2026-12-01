import { describe, it, expect } from "vitest";
import { z } from "zod";

// ─────────────────────────────────────────
// Inline minimal schemas matching production schemas
// (avoids DB imports in unit tests)
// ─────────────────────────────────────────

const passwordSchema = z
  .string()
  .min(8)
  .regex(/[A-Z]/)
  .regex(/[0-9]/)
  .regex(/[^A-Za-z0-9]/);

const contactSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  company: z.string().max(200).optional().or(z.literal("")),
  phone: z.string().max(30).optional().or(z.literal("")),
  message: z.string().min(10).max(5000),
});

const aiChatSchema = z.object({
  message: z.string().min(1).max(4000),
  module: z.enum(["PUBLIC", "SALES", "CLIENT", "RECRUITMENT", "MANAGEMENT"]),
  conversationId: z.string().optional(),
});

const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

// ─────────────────────────────────────────
// Password strength
// ─────────────────────────────────────────

describe("Password strength validation", () => {
  it("accepts strong password", () => {
    expect(passwordSchema.safeParse("Admin@2024!").success).toBe(true);
  });

  it("rejects password under 8 chars", () => {
    expect(passwordSchema.safeParse("Ab1!").success).toBe(false);
  });

  it("rejects password with no uppercase", () => {
    expect(passwordSchema.safeParse("admin@2024!").success).toBe(false);
  });

  it("rejects password with no number", () => {
    expect(passwordSchema.safeParse("Admin@Pass!").success).toBe(false);
  });

  it("rejects password with no special character", () => {
    expect(passwordSchema.safeParse("Admin12345").success).toBe(false);
  });

  it("rejects common passwords", () => {
    // These fail because they lack required character classes
    expect(passwordSchema.safeParse("password").success).toBe(false);
    expect(passwordSchema.safeParse("12345678").success).toBe(false);
  });
});

// ─────────────────────────────────────────
// Contact form validation
// ─────────────────────────────────────────

describe("Contact form validation", () => {
  const valid = { name: "John Doe", email: "john@example.com", message: "Hello, I need help with BPO services." };

  it("accepts valid submission", () => {
    expect(contactSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects name too short", () => {
    expect(contactSchema.safeParse({ ...valid, name: "J" }).success).toBe(false);
  });

  it("rejects invalid email", () => {
    expect(contactSchema.safeParse({ ...valid, email: "notanemail" }).success).toBe(false);
  });

  it("rejects message too short", () => {
    expect(contactSchema.safeParse({ ...valid, message: "Hi" }).success).toBe(false);
  });

  it("rejects message over 5000 chars", () => {
    expect(contactSchema.safeParse({ ...valid, message: "a".repeat(5001) }).success).toBe(false);
  });

  it("accepts optional company and phone", () => {
    expect(contactSchema.safeParse({ ...valid, company: "ACME Corp", phone: "+61400000000" }).success).toBe(true);
  });

  it("accepts empty string for optional fields", () => {
    expect(contactSchema.safeParse({ ...valid, company: "", phone: "" }).success).toBe(true);
  });
});

// ─────────────────────────────────────────
// AI chat input validation
// ─────────────────────────────────────────

describe("AI chat input validation", () => {
  it("accepts valid chat message", () => {
    expect(aiChatSchema.safeParse({ message: "Hello", module: "PUBLIC" }).success).toBe(true);
  });

  it("rejects empty message", () => {
    expect(aiChatSchema.safeParse({ message: "", module: "PUBLIC" }).success).toBe(false);
  });

  it("rejects message over 4000 chars", () => {
    expect(aiChatSchema.safeParse({ message: "a".repeat(4001), module: "PUBLIC" }).success).toBe(false);
  });

  it("rejects invalid module", () => {
    expect(aiChatSchema.safeParse({ message: "Hello", module: "INVALID" }).success).toBe(false);
  });

  it("accepts all valid modules", () => {
    const modules = ["PUBLIC", "SALES", "CLIENT", "RECRUITMENT", "MANAGEMENT"] as const;
    modules.forEach((m) => {
      expect(aiChatSchema.safeParse({ message: "test", module: m }).success).toBe(true);
    });
  });

  it("accepts optional conversationId", () => {
    expect(aiChatSchema.safeParse({ message: "test", module: "SALES", conversationId: "abc123" }).success).toBe(true);
  });
});

// ─────────────────────────────────────────
// Pagination bounds
// ─────────────────────────────────────────

describe("Pagination validation", () => {
  it("accepts valid page and limit", () => {
    expect(paginationSchema.safeParse({ page: 1, limit: 20 }).success).toBe(true);
  });

  it("rejects page 0", () => {
    expect(paginationSchema.safeParse({ page: 0, limit: 20 }).success).toBe(false);
  });

  it("rejects limit over 100", () => {
    expect(paginationSchema.safeParse({ page: 1, limit: 101 }).success).toBe(false);
  });

  it("rejects limit 0", () => {
    expect(paginationSchema.safeParse({ page: 1, limit: 0 }).success).toBe(false);
  });

  it("applies defaults", () => {
    const result = paginationSchema.safeParse({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBe(1);
      expect(result.data.limit).toBe(20);
    }
  });

  it("coerces string numbers", () => {
    const result = paginationSchema.safeParse({ page: "2", limit: "50" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBe(2);
      expect(result.data.limit).toBe(50);
    }
  });
});

// ─────────────────────────────────────────
// XSS input patterns
// ─────────────────────────────────────────

describe("XSS input rejection via length/type constraints", () => {
  // Zod validates types and lengths; actual HTML sanitization happens at storage layer.
  // These tests verify that oversized payloads (common in XSS probes) are rejected.

  it("rejects script tag payload in name field (too long)", () => {
    const longXss = "<script>".repeat(20) + "alert(1)</script>";
    expect(contactSchema.safeParse({ name: longXss, email: "x@x.com", message: "test message here" }).success).toBe(false);
  });

  it("accepts short name that happens to contain angle brackets (sanitized at storage)", () => {
    // The schema allows it — sanitization is the storage layer's responsibility
    // This test documents the expected behavior
    const result = contactSchema.safeParse({ name: "Jo<hn", email: "x@x.com", message: "test message here" });
    expect(result.success).toBe(true); // schema passes, storage layer sanitizes
  });
});
