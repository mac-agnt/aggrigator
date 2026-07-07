import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createSessionToken, hashPassword, setSessionCookie } from "@/lib/auth";
import { createUser, findUserByEmail } from "@/lib/db";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const fullName = String(body?.name || "").trim();
    const businessName = String(body?.business || "").trim();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");

    if (!fullName || !email || !password) {
      return NextResponse.json({ error: "Name, email, and password are required." }, { status: 400 });
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return NextResponse.json({ error: "An account already exists for that email." }, { status: 409 });
    }

    const id = crypto.randomUUID();
    await createUser({
      id,
      fullName,
      businessName,
      email,
      passwordHash: hashPassword(password),
    });

    const token = createSessionToken({ userId: id, email, name: fullName, business: businessName });
    setSessionCookie(cookies(), token);

    return NextResponse.json({ user: { id, email, name: fullName, business: businessName } }, { status: 201 });
  } catch (error) {
    console.error("Registration failed", error);
    return NextResponse.json({ error: "Registration is unavailable right now." }, { status: 500 });
  }
}
