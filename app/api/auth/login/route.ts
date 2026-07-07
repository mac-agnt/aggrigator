import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createSessionToken, setSessionCookie, verifyPassword } from "@/lib/auth";
import { findUserByEmail } from "@/lib/db";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    }

    const user = await findUserByEmail(email);
    if (!user || !verifyPassword(password, user.password_hash)) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const token = createSessionToken({
      userId: user.id,
      email: user.email,
      name: user.full_name,
      business: user.business_name || "",
    });
    setSessionCookie(cookies(), token);

    return NextResponse.json({
      user: { id: user.id, email: user.email, name: user.full_name, business: user.business_name || "" },
    });
  } catch (error) {
    console.error("Login failed", error);
    return NextResponse.json({ error: "Login is unavailable right now." }, { status: 500 });
  }
}
