import { SESSION_COOKIE, type SessionPayload } from "./session";

function getAuthSecret() {
  return process.env.AUTH_SECRET || "dev-only-change-this-auth-secret";
}

function base64urlToBytes(value: string) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  return Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
}

function bytesToBase64url(bytes: ArrayBuffer) {
  const binary = String.fromCharCode(...new Uint8Array(bytes));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function sign(value: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(getAuthSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return bytesToBase64url(signature);
}

export async function verifySessionCookie(cookieValue?: string | null): Promise<SessionPayload | null> {
  if (!cookieValue) return null;

  const [encoded, signature] = cookieValue.split(".");
  if (!encoded || !signature || (await sign(encoded)) !== signature) return null;

  try {
    const payload = JSON.parse(new TextDecoder().decode(base64urlToBytes(encoded))) as SessionPayload;
    if (!payload.userId || !payload.email || !payload.name || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export { SESSION_COOKIE };
