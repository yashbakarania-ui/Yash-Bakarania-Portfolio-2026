import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const JWT_SECRET = process.env.JWT_SECRET || "change-me";
const JWT_EXP_HOURS = parseInt(process.env.JWT_EXP_HOURS || "24", 10);
export const ADMIN_COOKIE = "yb_admin";

export function hashPassword(plain) {
  return bcrypt.hashSync(plain, 10);
}

export function verifyPassword(plain, hashed) {
  try {
    return bcrypt.compareSync(plain, hashed);
  } catch {
    return false;
  }
}

export function signToken(subject, extra = {}) {
  return jwt.sign({ sub: subject, ...extra }, JWT_SECRET, {
    expiresIn: `${JWT_EXP_HOURS}h`
  });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

/** Get current admin from request cookie. Returns null if invalid/missing. */
export async function getCurrentAdmin() {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  if (!token) return null;
  const payload = verifyToken(token);
  return payload?.sub ? { username: payload.sub, role: payload.role || "admin" } : null;
}

/** Use inside API routes to require auth. Returns 401 NextResponse if unauthorised. */
export async function requireAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Unauthorised" }, { status: 401 })
    };
  }
  return { ok: true, admin };
}

export function setAdminCookie(response, token) {
  response.cookies.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: JWT_EXP_HOURS * 60 * 60
  });
  return response;
}

export function clearAdminCookie(response) {
  response.cookies.set(ADMIN_COOKIE, "", { path: "/", maxAge: 0 });
  return response;
}
