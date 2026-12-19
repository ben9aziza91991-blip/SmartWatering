import { cookies } from "next/headers";
import {
  SESSION_COOKIE_NAME,
  SESSION_DURATION_MS,
  createSessionToken,
  verifySessionToken,
  type SessionData,
} from "@/lib/session-core";

export type { SessionData } from "@/lib/session-core";

export async function createSession(userId: number) {
  const prisma = (await import("@/lib/prisma")).default;
  const sessionId = crypto.randomUUID();
  const token = await createSessionToken(userId, sessionId);

  await prisma.session.create({
    data: {
      id: sessionId,
      userId,
      token,
      expiresAt: new Date(Date.now() + SESSION_DURATION_MS),
    },
  });

  return token;
}

export async function getSessionFromToken(
  token: string
): Promise<SessionData | null> {
  const sessionData = await verifySessionToken(token);
  if (!sessionData) return null;

  const prisma = (await import("@/lib/prisma")).default;
  const session = await prisma.session.findUnique({
    where: { id: sessionData.sessionId },
    select: {
      id: true,
      userId: true,
      token: true,
      expiresAt: true,
    },
  });

  if (!session || session.token !== token || session.expiresAt <= new Date()) {
    await prisma.session.deleteMany({
      where: { id: sessionData.sessionId },
    });
    return null;
  }

  return {
    userId: session.userId,
    sessionId: session.id,
  };
}

export async function getSession(): Promise<SessionData | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) return null;

  return getSessionFromToken(token);
}

export async function deleteSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (token) {
    const prisma = (await import("@/lib/prisma")).default;
    await prisma.session.deleteMany({
      where: { token },
    });
  }

  cookieStore.delete(SESSION_COOKIE_NAME);
}

export { SESSION_COOKIE_NAME };
