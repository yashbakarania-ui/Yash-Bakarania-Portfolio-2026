import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongo";

export async function GET() {
  let db_state = "ok";
  try {
    const db = await getDb();
    await db.command({ ping: 1 });
  } catch {
    db_state = "down";
  }
  return NextResponse.json({ status: "ok", db: db_state });
}
