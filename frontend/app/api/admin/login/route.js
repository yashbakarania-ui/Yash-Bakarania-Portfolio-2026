import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongo";
import { LoginSchema } from "@/lib/validators";
import { verifyPassword, signToken, setAdminCookie } from "@/lib/auth";
import { ensureSeed } from "@/lib/ensureSeed";

export async function POST(request) {
  await ensureSeed();
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ detail: "Invalid JSON" }, { status: 400 });
  }
  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ detail: "Invalid request" }, { status: 422 });
  }
  const { username, password } = parsed.data;

  const db = await getDb();
  const user = await db.collection("admins").findOne({ username });
  if (!user || !verifyPassword(password, user.password_hash || "")) {
    return NextResponse.json({ detail: "Invalid username or password" }, { status: 401 });
  }
  const token = signToken(username, { role: "admin" });
  const res = NextResponse.json({
    access_token: token,
    token_type: "bearer",
    user: { username }
  });
  return setAdminCookie(res, token);
}
