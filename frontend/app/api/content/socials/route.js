import { NextResponse } from "next/server";
import { getSingleton } from "@/lib/contentService";
import { SEED_SOCIALS } from "@/lib/seed";
export async function GET() {
  const doc = await getSingleton("socials");
  return NextResponse.json(doc?.items || SEED_SOCIALS);
}
