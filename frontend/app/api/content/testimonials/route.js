import { NextResponse } from "next/server";
import { listContent } from "@/lib/contentService";
export async function GET() {
  return NextResponse.json(await listContent("testimonials"));
}
