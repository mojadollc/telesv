import { z } from "zod";

// ─────────────────────────────────────────
// Environment variable schema
// Validated at startup — missing required vars throw immediately
// ─────────────────────────────────────────

const envSchema = z.object({
  // Runtime
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),

  // Database — required
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),

  // Auth — required
  NEXTAUTH_SECRET: z.string().min(32, "NEXTAUTH_SECRET must be at least 32 characters"),
  NEXTAUTH_URL: z.string().url().default("http://localhost:3000"),

  // App
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_APP_NAME: z.string().default("TELECENTRIX"),

  // Email — optional in development
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.string().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_FROM: z.string().optional(),

  // Redis — optional in development
  REDIS_URL: z.string().optional(),

  // Web Push — optional
  VAPID_PUBLIC_KEY: z.string().optional(),
  VAPID_PRIVATE_KEY: z.string().optional(),

  // File storage — optional
  S3_BUCKET: z.string().optional(),
  S3_REGION: z.string().optional(),
  S3_ACCESS_KEY: z.string().optional(),
  S3_SECRET_KEY: z.string().optional(),
  S3_ENDPOINT: z.string().optional(),

  // AI — optional
  OPENAI_API_KEY: z.string().optional(),
});

type Env = z.infer<typeof envSchema>;

function validateEnv(): Env {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    const errors = result.error.flatten().fieldErrors;
    const messages = Object.entries(errors)
      .map(([key, msgs]) => `  ${key}: ${msgs?.join(", ")}`)
      .join("\n");

    throw new Error(
      `\n❌ Invalid environment variables:\n${messages}\n\nCheck your .env.local file.\n`
    );
  }

  return result.data;
}

// Validate once at module load time
// In Next.js this runs during build and server startup
export const env = validateEnv();

// Feature flags derived from env
export const features = {
  emailEnabled: !!(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS),
  redisEnabled: !!env.REDIS_URL,
  pushEnabled: !!(env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY),
  storageEnabled: !!(env.S3_BUCKET && env.S3_ACCESS_KEY),
  aiEnabled: !!env.OPENAI_API_KEY,
} as const;
