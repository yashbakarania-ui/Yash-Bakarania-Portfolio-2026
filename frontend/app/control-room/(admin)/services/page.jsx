"use client";
import { Pencil, Trash2 } from "lucide-react";
import ResourceManager from "@/components/admin/ResourceManager";

const empty = { number: "", title: "", blurb: "", tags: [], order: 0 };
const fields = [
  { key: "number", label: "Number badge", hint: "e.g. / 01" },
  { key: "title", label: "Title", required: true },
  { key: "blurb", label: "Blurb", type: "textarea", full: true },
  { key: "order", label: "Order", type: "number" },
  { key: "tags", label: "Tags", type: "tags", full: true, hint: "Press Enter to add" }
];

export default function ServicesPage() {
  return (
    <ResourceManager
      title="Services" kicker="What you make" previewHref="/#services"
      resource="services" publicGet="/api/content/services"
      emptyForm={empty} fields={fields}
      prepareNew={(list) => ({ ...empty, order: list.length + 1, number: `/ ${String(list.length + 1).padStart(2, "0")}` })}
      renderItem={(s, { onEdit, onDelete, testid }) => (
        <div key={s.id} className="border border-[var(--line)] rounded-md p-7 mb-5" data-testid={`service-row-${s.id}`}>
          <div className="flex items-start justify-between mb-4">
            <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">{s.number}</span>
            <div className="flex items-center gap-2">
              <button onClick={onEdit} className="px-3 py-2 rounded-full border border-[var(--line)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors" data-testid={testid.edit}><Pencil size={14}/></button>
              <button onClick={onDelete} className="px-3 py-2 rounded-full border border-[var(--line)] hover:border-red-500 hover:text-red-500 transition-colors" data-testid={testid.delete}><Trash2 size={14}/></button>
            </div>
          </div>
          <div className="font-display text-3xl md:text-4xl uppercase leading-[1.05]">{s.title}</div>
          <p className="mt-3 font-grotesk text-[14px] text-[var(--ink-muted)]">{s.blurb}</p>
          {s.tags?.length > 0 && (<div className="mt-4 flex flex-wrap gap-2">{s.tags.map((t) => <span key={t} className="px-3 py-1.5 rounded-full border border-[var(--line)] font-mono text-[9px] tracking-[0.22em] uppercase text-[var(--ink-muted)]">{t}</span>)}</div>)}
        </div>
      )}
    />
  );
}
