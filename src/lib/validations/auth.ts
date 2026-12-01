import { z } from "zod";

const passwordSchema = z
  .string()
  .min(8, "At least 8 characters")
  .regex(/[A-Z]/, "Must contain an uppercase letter")
  .regex(/[0-9]/, "Must contain a number")
  .regex(/[^A-Za-z0-9]/, "Must contain a special character");

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().email("Invalid email address"),
  password: passwordSchema,
  inviteToken: z.string().optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1),
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const updateProfileSchema = z.object({
  name: z.string().min(2).max(100),
  phone: z.string().max(30).optional().or(z.literal("")),
  title: z.string().max(100).optional().or(z.literal("")),
  department: z.string().max(100).optional().or(z.literal("")),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const inviteUserSchema = z.object({
  email: z.string().email("Invalid email address"),
  role: z.enum([
    "SUPER_ADMIN", "ADMIN", "BDM", "SALES_REP", "CLIENT_ADMIN", "CLIENT_MEMBER",
    "PARTNER_ADMIN", "PARTNER_MEMBER", "EVENT_MANAGER", "TALENT_ADMIN",
    "RECRUITER", "HR_MANAGER", "OPS_MANAGER", "OPS_SUPERVISOR", "TEAM_LEADER", "AGENT",
  ]),
});

export const updateUserSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  role: z.enum([
    "SUPER_ADMIN", "ADMIN", "BDM", "SALES_REP", "CLIENT_ADMIN", "CLIENT_MEMBER",
    "PARTNER_ADMIN", "PARTNER_MEMBER", "EVENT_MANAGER", "TALENT_ADMIN",
    "RECRUITER", "HR_MANAGER", "OPS_MANAGER", "OPS_SUPERVISOR", "TEAM_LEADER", "AGENT",
  ]).optional(),
  active: z.boolean().optional(),
  title: z.string().max(100).optional(),
  department: z.string().max(100).optional(),
  phone: z.string().max(30).optional(),
});

export const updateOrgSchema = z.object({
  name: z.string().min(2).max(200),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().max(30).optional().or(z.literal("")),
  logo: z.string().url().optional().or(z.literal("")),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type InviteUserInput = z.infer<typeof inviteUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type UpdateOrgInput = z.infer<typeof updateOrgSchema>;
