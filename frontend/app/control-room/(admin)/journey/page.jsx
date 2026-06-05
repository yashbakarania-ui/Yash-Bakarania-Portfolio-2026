"use client";
import { Pencil, Trash2 } from "lucide-react";
import ResourceManager from "@/components/admin/ResourceManager";

const empty = { year: "", chapter: "", title: "", body: "", tag: "", order: 0 };
const fields = [
  { key: "year", label: "Year", required: true, hint: "2024 or Now" },
  { key: "chapter", label: "Chapter label" },
  { key: "title", label: "Title", required: true, full: true },
  { key: "body", label: "Body", type: "textarea", full: true },
  { key: "tag", label: "Tag" },
  { key: "order", label: "Order", type: "number" }
];

export default function JourneyPage() {
  return (
    <ResourceManager
      title="Journey Chapters" kicker="/journey page" previewHref="/journey"
      resource="journey" publicGet="/api/content/journey"
      emptyForm={empty} fields={fields}
      prepareNew={(list) => ({ ...empty, order: list.length + 1, chapter: `Chapter ${String(list.length + 1).padStart(2, "0")}` })}
      renderItem={(j, { onEdit, onDelete, testid }) => (
        <div key={j.id} className="border border-[var(--line)] rounded-md p-7 mb-5" data-testid={`journey-row-${j.id}`}>
          <div className="flex items-start justify-between gap-6 mb-4">
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <span className="font-display text-4xl md:text-5xl uppercase leading-none" style={{ color: "var(--accent)" }}>{j.year}</span>
                <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">{j.chapter}</span>
                {j.tag && <span className="px-2 py-1 rounded-full border border-[var(--line)] font-mono text-[9px] tracking-[0.22em] uppercase">{j.tag}</span>}
              </div>
              <div className="font-display text-2xl md:text-3xl uppercase mt-3 leading-[1.05]">{j.title}</div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button onClick={onEdit} className="px-3 py-2 rounded-full border border-[var(--line)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors" data-testid={testid.edit}><Pencil size={14}/></button>
              <button onClick={onDelete} className="px-3 py-2 rounded-full border border-[var(--line)] hover:border-red-500 hover:text-red-500 transition-colors" data-testid={testid.delete}><Trash2 size={14}/></button>
            </div>
          </div>
          {j.body && <p className="font-grotesk text-[14px] text-[var(--ink-muted)] line-clamp-3">{j.body}</p>}
          <div className="mt-3 font-mono text-[10px] tracking-[0.28em] uppercase text-[var(--ink-muted)]">Order: {j.order}</div>
        </div>
      )}
    />
  );
}
