import { describe, it, expect } from "vitest";
import {
  loginSchema, registerSchema, forgotPasswordSchema,
  resetPasswordSchema, changePasswordSchema, inviteUserSchema,
} from "@/lib/validations/auth";

describe("loginSchema", () => {
  it("accepts valid credentials", () => {
    expect(loginSchema.safeParse({ email: "user@test.com", password: "password123" }).success).toBe(true);
  });
  it("rejects invalid email", () => {
    expect(loginSchema.safeParse({ email: "notanemail", password: "password123" }).success).toBe(false);
  });
  it("rejects empty password", () => {
    expect(loginSchema.safeParse({ email: "user@test.com", password: "" }).success).toBe(false);
  });
});

describe("registerSchema", () => {
  const valid = { name: "John Doe", email: "john@test.com", password: "Admin@2024!" };
  it("accepts valid registration", () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });
  it("rejects short name", () => {
    expect(registerSchema.safeParse({ ...valid, name: "J" }).success).toBe(false);
  });
  it("rejects weak password — no uppercase", () => {
    expect(registerSchema.safeParse({ ...valid, password: "admin@2024!" }).success).toBe(false);
  });
  it("rejects weak password — no number", () => {
    expect(registerSchema.safeParse({ ...valid, password: "Admin@Pass!" }).success).toBe(false);
  });
  it("rejects weak password — no special char", () => {
    expect(registerSchema.safeParse({ ...valid, password: "Admin12345" }).success).toBe(false);
  });
  it("accepts optional inviteToken", () => {
    expect(registerSchema.safeParse({ ...valid, inviteToken: "abc123" }).success).toBe(true);
  });
});

describe("forgotPasswordSchema", () => {
  it("accepts valid email", () => {
    expect(forgotPasswordSchema.safeParse({ email: "user@test.com" }).success).toBe(true);
  });
  it("rejects invalid email", () => {
    expect(forgotPasswordSchema.safeParse({ email: "bad" }).success).toBe(false);
  });
});

describe("resetPasswordSchema", () => {
  const valid = { token: "abc", password: "Admin@2024!", confirmPassword: "Admin@2024!" };
  it("accepts matching passwords", () => {
    expect(resetPasswordSchema.safeParse(valid).success).toBe(true);
  });
  it("rejects mismatched passwords", () => {
    expect(resetPasswordSchema.safeParse({ ...valid, confirmPassword: "Different@1!" }).success).toBe(false);
  });
  it("rejects missing token", () => {
    expect(resetPasswordSchema.safeParse({ ...valid, token: "" }).success).toBe(false);
  });
});

describe("changePasswordSchema", () => {
  const valid = { currentPassword: "Old@Pass1!", newPassword: "New@Pass1!", confirmPassword: "New@Pass1!" };
  it("accepts valid change", () => {
    expect(changePasswordSchema.safeParse(valid).success).toBe(true);
  });
  it("rejects mismatched confirm", () => {
    expect(changePasswordSchema.safeParse({ ...valid, confirmPassword: "Wrong@1!" }).success).toBe(false);
  });
});

describe("inviteUserSchema", () => {
  it("accepts valid invite", () => {
    expect(inviteUserSchema.safeParse({ email: "new@test.com", role: "AGENT" }).success).toBe(true);
  });
  it("rejects invalid role", () => {
    expect(inviteUserSchema.safeParse({ email: "new@test.com", role: "INVALID_ROLE" }).success).toBe(false);
  });
  it("rejects invalid email", () => {
    expect(inviteUserSchema.safeParse({ email: "notvalid", role: "AGENT" }).success).toBe(false);
  });
});
