import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongo";
import { requireAdmin } from "@/lib/auth";

export async function DELETE(_request, ctx) {
  const { id } = await ctx.params;
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  const db = await getDb();
  const res = await db.collection("inquiries").deleteOne({ id });
  if (!res.deletedCount) return NextResponse.json({ detail: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true, deleted: id });
}
