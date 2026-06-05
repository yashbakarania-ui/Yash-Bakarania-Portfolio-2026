"use client";
import { Pencil, Trash2 } from "lucide-react";
import ResourceManager from "@/components/admin/ResourceManager";

const empty = {
  role: "",
  company: "",
  period: "",
  duration: "",
  current: false,
  summary: "",
  highlights: [],
  order: 0
};

const fields = [
  { key: "role", label: "Role / Title", required: true },
  { key: "company", label: "Company", required: true },
  { key: "period", label: "Period", hint: "e.g. Aug 2025 – Present" },
  { key: "duration", label: "Duration", hint: "e.g. 11 Months" },
  { key: "current", label: "Currently here", type: "boolean" },
  { key: "order", label: "Order", type: "number" },
  { key: "summary", label: "Summary", type: "textarea", full: true },
  { key: "highlights", label: "Highlights", type: "tags", full: true, hint: "Press Enter to add" }
];

export default function ExperiencePage() {
  return (
    <ResourceManager
      title="Experience" kicker="Roles & history" previewHref="/#experience"
      resource="experience" publicGet="/api/content/experience"
      emptyForm={empty} fields={fields}
      prepareNew={(list) => ({ ...empty, order: list.length + 1 })}
      renderItem={(e, { onEdit, onDelete, testid }) => (
        <div key={e.id} className="border border-[var(--line)] rounded-md p-7 mb-5" data-testid={`experience-row-${e.id}`}>
          <div className="flex items-start justify-between gap-4 mb-3 flex-wrap">
            <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)] flex items-center gap-3 flex-wrap">
              <span>{e.period}</span>
              {e.duration && <span className="opacity-60">· {e.duration}</span>}
              {e.current && <span className="text-[var(--accent)]">· current</span>}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button onClick={onEdit} className="px-3 py-2 rounded-full border border-[var(--line)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors" data-testid={testid.edit}><Pencil size={14}/></button>
              <button onClick={onDelete} className="px-3 py-2 rounded-full border border-[var(--line)] hover:border-red-500 hover:text-red-500 transition-colors" data-testid={testid.delete}><Trash2 size={14}/></button>
            </div>
          </div>
          <div className="font-display text-3xl md:text-4xl uppercase leading-[1.05]">{e.role}</div>
          <div className="mt-1 font-grotesk text-[14px] text-[var(--ink-muted)]">{e.company}</div>
          {e.summary && <p className="mt-3 font-grotesk text-[14px] text-[var(--ink-muted)]">{e.summary}</p>}
          {e.highlights?.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {e.highlights.map((h) => (
                <span key={h} className="px-3 py-1.5 rounded-full border border-[var(--line)] font-mono text-[9px] tracking-[0.22em] uppercase text-[var(--ink-muted)]">{h}</span>
              ))}
            </div>
          )}
        </div>
      )}
    />
  );
}
