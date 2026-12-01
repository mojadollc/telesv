import { NextResponse } from "next/server";
import { checkDatabaseConnection } from "@/lib/prisma";
import { APP } from "@/config/constants";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

async function checkRedis(): Promise<{ status: "up" | "down"; latencyMs?: number; error?: string }> {
  const redisUrl = process.env.REDIS_URL;
  if (!redisUrl) return { status: "down", error: "REDIS_URL not configured" };

  try {
    const { Redis } = await import("ioredis");
    const client = new Redis(redisUrl, { lazyConnect: true, connectTimeout: 3000, maxRetriesPerRequest: 1 });
    const start = Date.now();
    await client.connect();
    await client.ping();
    const latencyMs = Date.now() - start;
    await client.quit();
    return { status: "up", latencyMs };
  } catch (err) {
    return { status: "down", error: err instanceof Error ? err.message : "Unknown error" };
  }
}

export async function GET() {
  const startTime = Date.now();

  const [db, redis] = await Promise.all([
    checkDatabaseConnection(),
    checkRedis(),
  ]);

  const allUp = db.connected && redis.status === "up";
  const httpStatus = allUp ? 200 : 503;
  const status = allUp ? "healthy" : "degraded";

  return NextResponse.json(
    {
      status,
      app: APP.name,
      version: APP.version,
      environment: process.env.NODE_ENV,
      timestamp: new Date().toISOString(),
      uptime: Math.round(process.uptime()),
      responseTimeMs: Date.now() - startTime,
      services: {
        database: {
          status: db.connected ? "up" : "down",
          latencyMs: db.latencyMs,
          ...(db.error ? { error: db.error } : {}),
        },
        redis: {
          status: redis.status,
          latencyMs: redis.latencyMs,
          ...(redis.error ? { error: redis.error } : {}),
        },
      },
    },
    { status: httpStatus },
  );
}
