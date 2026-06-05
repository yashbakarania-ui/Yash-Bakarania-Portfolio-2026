"use client";
import { Pencil, Trash2 } from "lucide-react";
import ResourceManager from "@/components/admin/ResourceManager";

const empty = { quote: "", name: "", role: "", order: 0 };
const fields = [
  { key: "quote", label: "Quote", type: "textarea", full: true, required: true },
  { key: "name", label: "Name", required: true },
  { key: "role", label: "Role / company" },
  { key: "order", label: "Order", type: "number" }
];

export default function TestimonialsPage() {
  return (
    <ResourceManager
      title="Testimonials" kicker="Words" previewHref="/"
      resource="testimonials" publicGet="/api/content/testimonials"
      emptyForm={empty} fields={fields}
      prepareNew={(list) => ({ ...empty, order: list.length + 1 })}
      renderItem={(t, { onEdit, onDelete, testid }) => (
        <div key={t.id} className="py-7 flex items-start justify-between gap-6 border-b border-[var(--line)]" data-testid={`testimonial-row-${t.id}`}>
          <div className="min-w-0">
            <p className="font-display text-2xl md:text-3xl uppercase leading-[1.1]">“{t.quote}”</p>
            <div className="mt-3 font-grotesk text-[14px]">{t.name}</div>
            <div className="font-mono text-[10px] tracking-[0.28em] uppercase text-[var(--ink-muted)] mt-1">{t.role}</div>
            <div className="font-mono text-[10px] tracking-[0.28em] uppercase text-[var(--ink-muted)] mt-1">Order: {t.order}</div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button onClick={onEdit} className="px-3 py-2 rounded-full border border-[var(--line)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors" data-testid={testid.edit}><Pencil size={14}/></button>
            <button onClick={onDelete} className="px-3 py-2 rounded-full border border-[var(--line)] hover:border-red-500 hover:text-red-500 transition-colors" data-testid={testid.delete}><Trash2 size={14}/></button>
          </div>
        </div>
      )}
    />
  );
}
