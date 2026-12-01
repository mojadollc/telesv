import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import { UserRole } from "@prisma/client";

const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION_MINUTES = 15;

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 }, // 8 hour sessions
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await prisma.user.findUnique({
          where: { email: credentials.email.toLowerCase().trim() },
          include: { organization: { select: { id: true, slug: true, name: true, active: true } } },
        });

        if (!user || !user.active) return null;
        if (!user.organization.active) return null;

        // Account lockout check
        if (user.lockedUntil && user.lockedUntil > new Date()) {
          throw new Error("ACCOUNT_LOCKED");
        }

        const valid = await bcrypt.compare(credentials.password, user.password);

        if (!valid) {
          const attempts = user.loginAttempts + 1;
          const updateData: any = { loginAttempts: attempts };
          if (attempts >= MAX_LOGIN_ATTEMPTS) {
            updateData.lockedUntil = new Date(Date.now() + LOCKOUT_DURATION_MINUTES * 60 * 1000);
          }
          await prisma.user.update({ where: { id: user.id }, data: updateData });
          return null;
        }

        // Reset on successful login
        await prisma.user.update({
          where: { id: user.id },
          data: { lastLogin: new Date(), loginAttempts: 0, lockedUntil: null },
        });

        // Audit log
        await prisma.activityLog.create({
          data: {
            userId: user.id,
            action: "USER_LOGIN",
            entity: "User",
            entityId: user.id,
            ip: req?.headers?.["x-forwarded-for"] as string ?? null,
            userAgent: req?.headers?.["user-agent"] as string ?? null,
          },
        });

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          organizationId: user.organizationId,
          organizationSlug: user.organization.slug,
          avatar: user.avatar,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
        token.organizationId = (user as any).organizationId;
        token.organizationSlug = (user as any).organizationSlug;
        token.avatar = (user as any).avatar;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
        (session.user as any).organizationId = token.organizationId;
        (session.user as any).organizationSlug = token.organizationSlug;
        (session.user as any).avatar = token.avatar;
      }
      return session;
    },
  },
};
