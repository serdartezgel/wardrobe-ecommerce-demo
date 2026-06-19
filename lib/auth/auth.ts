import { ForbiddenError, UnauthorizedError } from "@/lib/config/http-errors";

export type Role = "admin" | "staff" | "customer";

export type Session = {
  user: {
    id: string;
    role: Role;
  };
};

export type User = Session["user"];

export const getSession = async (): Promise<Session | null> => {
  return null;
};

export const requireAuth = async (): Promise<Session> => {
  const session = await getSession();
  if (!session) throw new UnauthorizedError();
  return session;
};

export const requireRole = (session: Session, ...roles: Role[]): void => {
  if (!roles.includes(session.user.role)) throw new ForbiddenError();
};
