import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";

import { ForbiddenError, UnauthorizedError } from "@/lib/config/http-errors";
import { prisma } from "@/lib/db";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: true,
        defaultValue: "customer",
        input: false,
      },
    },
  },
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
export type User = typeof auth.$Infer.Session.user;
export type Role = "admin" | "staff" | "customer";

export const getSession = async (): Promise<Session | null> => {
  return auth.api.getSession({ headers: await headers() });
};

export const requireAuth = async (): Promise<Session> => {
  const session = await getSession();
  if (!session) throw new UnauthorizedError();
  return session;
};

export const requireRole = (session: Session, ...roles: Role[]): void => {
  if (!roles.includes(session.user.role as Role)) throw new ForbiddenError();
};
