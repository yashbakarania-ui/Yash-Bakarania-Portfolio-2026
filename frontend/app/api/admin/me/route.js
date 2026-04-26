import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ detail: "Unauthorised" }, { status: 401 });
  return NextResponse.json(admin);
}
