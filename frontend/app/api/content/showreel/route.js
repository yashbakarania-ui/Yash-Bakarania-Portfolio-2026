import { NextResponse } from "next/server";
import { getSingleton } from "@/lib/contentService";
import { SEED_SHOWREEL } from "@/lib/seed";
export async function GET() {
  return NextResponse.json((await getSingleton("showreel")) || SEED_SHOWREEL);
}
