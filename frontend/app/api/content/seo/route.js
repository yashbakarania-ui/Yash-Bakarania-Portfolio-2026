import { NextResponse } from "next/server";
import { getSingleton } from "@/lib/contentService";
import { SEED_SEO } from "@/lib/seed";
export async function GET() {
  return NextResponse.json((await getSingleton("seo")) || SEED_SEO);
}
