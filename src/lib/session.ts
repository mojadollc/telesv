import { getServerSession } from "next-auth";
import { authOptions } from "./auth";
import { UserRole } from "@prisma/client";
import { can, Permission, isAdmin } from "./rbac";

export type AuthSession = {
  user: {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    organizationId: string;
    organizationSlug: string;
    avatar?: string | null;
  };
};

export async function getSession(): Promise<AuthSession | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;
  return session as AuthSession;
}

export async function requireAuth(): Promise<AuthSession> {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHORIZED");
  return session;
}

export async function requirePermission(permission: Permission): Promise<AuthSession> {
  const session = await requireAuth();
  if (!can(session.user.role, permission)) throw new Error("FORBIDDEN");
  return session;
}

export async function requireAdmin(): Promise<AuthSession> {
  const session = await requireAuth();
  if (!isAdmin(session.user.role)) throw new Error("FORBIDDEN");
  return session;
}

// Use in API routes to get session + validate org ownership
export async function getApiSession() {
  const session = await getSession();
  if (!session) return null;
  return {
    userId: session.user.id,
    organizationId: session.user.organizationId,
    role: session.user.role,
    name: session.user.name,
    email: session.user.email,
  };
}
