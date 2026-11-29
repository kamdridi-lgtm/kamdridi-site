import crypto from "crypto";

const SESSION_COOKIE_NAME = "kamdridi_fan_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

type SessionUser = {
  name: string;
  email: string;
};

type SessionPayload = SessionUser & {
  issuedAt: number;
  expiresAt: number;
};

function getSecret() {
  const secret = process.env.FAN_CLUB_SESSION_SECRET?.trim();
  if (secret && secret.length >= 32) {
    return secret;
  }

  if (process.env.NODE_ENV === "production" || process.env.VERCEL === "1") {
    throw new Error("FAN_CLUB_SESSION_SECRET must be configured with at least 32 characters.");
  }

  return "local-development-session-secret-do-not-use-in-production";
}

function shouldUseSecureCookies() {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.startsWith("https://");
  }

  return process.env.NODE_ENV === "production" && Boolean(process.env.VERCEL_URL);
}

function sign(value: string) {
  return crypto.createHmac("sha256", getSecret()).update(value).digest("hex");
}

function signaturesMatch(expected: string, actual: string) {
  try {
    const left = Buffer.from(expected, "hex");
    const right = Buffer.from(actual, "hex");
    return left.length === right.length && crypto.timingSafeEqual(left, right);
  } catch {
    return false;
  }
}

export function createSessionToken(user: SessionUser) {
  const now = Date.now();
  const payload: SessionPayload = {
    ...user,
    issuedAt: now,
    expiresAt: now + SESSION_TTL_MS
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = sign(encodedPayload);
  return `${encodedPayload}.${signature}`;
}

export function verifySessionToken(token: string | undefined | null): SessionUser | null {
  if (!token) {
    return null;
  }

  const [encodedPayload, signature] = token.split(".");
  if (!encodedPayload || !signature) {
    return null;
  }

  let expectedSignature: string;
  try {
    expectedSignature = sign(encodedPayload);
  } catch {
    return null;
  }

  if (!signaturesMatch(expectedSignature, signature)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8")) as Partial<SessionPayload>;

    if (
      !payload.name ||
      !payload.email ||
      !Number.isFinite(payload.issuedAt) ||
      !Number.isFinite(payload.expiresAt) ||
      Number(payload.expiresAt) <= Date.now() ||
      Number(payload.issuedAt) > Date.now() + 5 * 60 * 1000
    ) {
      return null;
    }

    return {
      name: payload.name,
      email: payload.email
    };
  } catch {
    return null;
  }
}

export const sessionCookie = {
  name: SESSION_COOKIE_NAME,
  options: {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: shouldUseSecureCookies(),
    path: "/",
    maxAge: SESSION_TTL_MS / 1000
  }
};

export function getSessionCookieOptions(requestUrl?: string) {
  return {
    ...sessionCookie.options,
    secure: requestUrl ? requestUrl.startsWith("https://") : sessionCookie.options.secure
  };
}
