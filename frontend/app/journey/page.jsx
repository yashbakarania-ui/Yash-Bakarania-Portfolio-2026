import { listContent } from "@/lib/contentService";
import CustomCursor from "@/components/CustomCursor";
import SmoothScroll from "@/components/SmoothScroll";
import JourneyClient from "@/components/JourneyClient";

export const dynamic = "force-dynamic";
export const metadata = { title: "Journey", description: "The road to motion — Yash Bakarania's journey from 2022 to today." };

export default async function JourneyPage() {
  const list = await listContent("journey");
  return (
    <div className="grain relative bg-[var(--bg)] text-[var(--ink)] min-h-screen">
      <CustomCursor />
      <SmoothScroll />
      <JourneyClient list={list} />
    </div>
  );
}
