import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getSingleton, setSingleton } from "@/lib/contentService";
import { ShowreelSchema } from "@/lib/validators";
import { SEED_SHOWREEL } from "@/lib/seed";

export async function GET() {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  return NextResponse.json((await getSingleton("showreel")) || SEED_SHOWREEL);
}

export async function PUT(request) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ detail: "Invalid JSON" }, { status: 400 }); }
  const parsed = ShowreelSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ detail: "Invalid" }, { status: 422 });
  const saved = await setSingleton("showreel", parsed.data);
  return NextResponse.json(saved);
}
