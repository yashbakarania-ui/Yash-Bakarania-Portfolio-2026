"use client";
import { Pencil, Trash2 } from "lucide-react";
import ResourceManager from "@/components/admin/ResourceManager";

const empty = { name: "", level: 80, family: "", years: 1, order: 0 };
const fields = [
  { key: "name", label: "Name", required: true, full: true },
  { key: "family", label: "Family", hint: "Motion Graphics" },
  { key: "years", label: "Years", type: "number" },
  { key: "level", label: "Level", type: "range", min: 0, max: 100, full: true },
  { key: "order", label: "Order", type: "number" }
];

export default function SkillsPage() {
  return (
    <ResourceManager
      title="Skills" kicker="Tools" previewHref="/#skills"
      resource="skills" publicGet="/api/content/skills"
      emptyForm={empty} fields={fields}
      prepareNew={(list) => ({ ...empty, order: list.length + 1 })}
      renderItem={(s, { onEdit, onDelete, testid }) => (
        <div key={s.id} className="py-6 flex items-center justify-between gap-6 flex-wrap border-b border-[var(--line)]" data-testid={`skill-row-${s.id}`}>
          <div className="flex items-baseline gap-5 min-w-0">
            <span className="font-mono text-[10px] tracking-[0.3em] uppercase text-[var(--ink-muted)]">/ {String(s.order || 0).padStart(2, "0")}</span>
            <span className="font-display text-3xl md:text-4xl uppercase">{s.name}</span>
            <span className="font-mono text-[10px] tracking-[0.28em] uppercase text-[var(--ink-muted)]">{s.family}</span>
          </div>
          <div className="flex items-center gap-6">
            <div className="w-44 hidden sm:block">
              <div className="h-px bg-[var(--line)] relative overflow-hidden"><div className="absolute inset-y-0 left-0 bg-[var(--accent)]" style={{ width: `${s.level}%` }} /></div>
              <div className="mt-1 font-mono text-[10px] tracking-[0.22em] uppercase text-[var(--ink-muted)]">{s.level}% · {s.years} yrs</div>
            </div>
            <button onClick={onEdit} className="px-3 py-2 rounded-full border border-[var(--line)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors" data-testid={testid.edit}><Pencil size={14}/></button>
            <button onClick={onDelete} className="px-3 py-2 rounded-full border border-[var(--line)] hover:border-red-500 hover:text-red-500 transition-colors" data-testid={testid.delete}><Trash2 size={14}/></button>
          </div>
        </div>
      )}
    />
  );
}
