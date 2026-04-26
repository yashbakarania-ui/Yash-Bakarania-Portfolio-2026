// Generic admin CRUD helpers reused by all resource routes.
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createContent, updateContent, deleteContent } from "@/lib/contentService";

export async function adminCreate(request, coll, schema) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ detail: "Invalid JSON" }, { status: 400 }); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ detail: parsed.error.issues.map((i) => ({ msg: i.message, loc: i.path })) }, { status: 422 });
  }
  const created = await createContent(coll, parsed.data);
  return NextResponse.json(created, { status: 201 });
}

export async function adminUpdate(request, ctx, coll, schema) {
  const { id } = await ctx.params;
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ detail: "Invalid JSON" }, { status: 400 }); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ detail: parsed.error.issues.map((i) => ({ msg: i.message, loc: i.path })) }, { status: 422 });
  }
  const updated = await updateContent(coll, id, parsed.data);
  if (!updated) return NextResponse.json({ detail: "Not found" }, { status: 404 });
  return NextResponse.json(updated);
}

export async function adminDelete(_request, ctx, coll) {
  const { id } = await ctx.params;
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  const ok = await deleteContent(coll, id);
  if (!ok) return NextResponse.json({ detail: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true, deleted: id });
}
