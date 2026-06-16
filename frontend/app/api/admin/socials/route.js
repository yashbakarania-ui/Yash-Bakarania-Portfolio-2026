import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getSingleton, setSingleton } from "@/lib/contentService";
import { SocialsSchema } from "@/lib/validators";
import { SEED_SOCIALS } from "@/lib/seed";

export async function GET() {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  const doc = await getSingleton("socials");
  return NextResponse.json(doc || { items: SEED_SOCIALS });
}

export async function PUT(request) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ detail: "Invalid JSON" }, { status: 400 }); }
  const parsed = SocialsSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ detail: "Invalid" }, { status: 422 });
  const saved = await setSingleton("socials", parsed.data);
  return NextResponse.json(saved);
}
