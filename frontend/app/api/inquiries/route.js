import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { headers } from "next/headers";
import { getDb } from "@/lib/mongo";
import { InquirySchema } from "@/lib/validators";
import { uuid, nowISO } from "@/lib/utils";
import { requireAdmin } from "@/lib/auth";

export async function POST(request) {
  let payload;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ detail: "Invalid JSON" }, { status: 400 });
  }
  const parsed = InquirySchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { detail: parsed.error.issues.map((i) => ({ msg: i.message, loc: i.path })) },
      { status: 422 }
    );
  }
  const data = parsed.data;
  const db = await getDb();
  const now = new Date();

  // 60s dedupe on (email, message)
  const recent = await db.collection("inquiries").findOne(
    { email: data.email, message: data.message },
    { sort: { created_at: -1 } }
  );
  if (recent?.created_at) {
    try {
      const recentAt = new Date(recent.created_at);
      if ((now - recentAt) / 1000 < 60) {
        return NextResponse.json({ detail: "Looks like you already sent this. Give it a moment." }, { status: 429 });
      }
    } catch (err) {
      // Non-fatal: stored timestamp couldn't be parsed. Skip dedupe and continue accepting the inquiry.
      console.warn("Inquiry dedupe: could not parse stored created_at", err);
    }
  }

  const hdrs = await headers();
  const ua = hdrs.get("user-agent");
  const ip = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() || hdrs.get("x-real-ip") || "";
  const ip_hash = ip ? crypto.createHash("sha256").update(ip).digest("hex") : null;

  const doc = {
    id: uuid(),
    name: data.name,
    email: data.email,
    company: data.company || "",
    service: data.service,
    budget: data.budget,
    message: data.message,
    created_at: nowISO(),
    source: "website",
    user_agent: ua,
    ip_hash
  };
  await db.collection("inquiries").insertOne(doc);

  const { _id, user_agent, ip_hash: _h, ...out } = doc;
  return NextResponse.json(out, { status: 201 });
}

export async function GET(request) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  const { searchParams } = new URL(request.url);
  const skip = Math.max(0, parseInt(searchParams.get("skip") || "0", 10));
  const limit = Math.max(1, Math.min(200, parseInt(searchParams.get("limit") || "50", 10)));

  const db = await getDb();
  const docs = await db
    .collection("inquiries")
    .find({}, {
      projection: {
        _id: 0, id: 1, name: 1, email: 1, company: 1,
        service: 1, budget: 1, message: 1, created_at: 1, source: 1
      }
    })
    .sort({ created_at: -1 })
    .skip(skip)
    .limit(limit)
    .toArray();
  return NextResponse.json(docs);
}
