import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/session";

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID ?? "";
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET ?? "";
const REDIRECT_URI = `${process.env.NEXTAUTH_URL ?? "http://localhost:3000"}/api/appointments/google/callback`;

// GET: return auth URL or current connection status
export async function GET(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const action = searchParams.get("action");

  if (action === "connect") {
    if (!GOOGLE_CLIENT_ID) return NextResponse.json({ error: "Google Calendar not configured." }, { status: 503 });
    const params = new URLSearchParams({
      client_id: GOOGLE_CLIENT_ID,
      redirect_uri: REDIRECT_URI,
      response_type: "code",
      scope: "https://www.googleapis.com/auth/calendar.events",
      access_type: "offline",
      prompt: "consent",
      state: session.userId,
    });
    return NextResponse.json({ authUrl: `https://accounts.google.com/o/oauth2/v2/auth?${params}` });
  }

  if (action === "disconnect") {
    await prisma.googleCalendarToken.deleteMany({ where: { userId: session.userId } });
    return NextResponse.json({ success: true });
  }

  // Default: return connection status
  const token = await prisma.googleCalendarToken.findUnique({ where: { userId: session.userId } });
  return NextResponse.json({
    connected: !!token,
    syncEnabled: token?.syncEnabled ?? false,
    calendarId: token?.calendarId ?? "primary",
  });
}

// POST: toggle sync or update calendarId
export async function POST(req: NextRequest) {
  const session = await getApiSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const token = await prisma.googleCalendarToken.findUnique({ where: { userId: session.userId } });
  if (!token) return NextResponse.json({ error: "Google Calendar not connected." }, { status: 400 });

  const updated = await prisma.googleCalendarToken.update({
    where: { userId: session.userId },
    data: {
      syncEnabled: body.syncEnabled ?? token.syncEnabled,
      calendarId: body.calendarId ?? token.calendarId,
    },
  });

  return NextResponse.json({ connected: true, syncEnabled: updated.syncEnabled, calendarId: updated.calendarId });
}
