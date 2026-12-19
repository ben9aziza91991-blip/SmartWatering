import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE_NAME = "session";
export const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 7;

export function getJwtSecret() {
  return new TextEncoder().encode(
    process.env.JWT_SECRET ?? "dev-secret-change-me"
  );
}

export type SessionData = {
  userId: number;
  sessionId: string;
};

export async function verifySessionToken(
  token: string
): Promise<SessionData | null> {
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    const userId = Number(payload.userId);
    const sessionId =
      typeof payload.sessionId === "string" ? payload.sessionId : null;

    if (!sessionId || Number.isNaN(userId)) {
      return null;
    }

    return { userId, sessionId };
  } catch {
    return null;
  }
}

export async function createSessionToken(
  userId: number,
  sessionId: string
) {
  return new SignJWT({
    userId,
    sessionId,
    type: "session",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}
