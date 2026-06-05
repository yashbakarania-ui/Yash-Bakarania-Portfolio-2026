"use client";
import { Pencil, Trash2 } from "lucide-react";
import ResourceManager from "@/components/admin/ResourceManager";

const empty = { index: "", title: "", client: "", year: "", category: "", span: "small", poster: "", video_url: "", desc: "", order: 0 };
const fields = [
  { key: "title", label: "Title", required: true },
  { key: "index", label: "Index", hint: "e.g. 01, 02" },
  { key: "client", label: "Client" },
  { key: "year", label: "Year" },
  { key: "category", label: "Category" },
  { key: "order", label: "Order", type: "number" },
  { key: "span", label: "Card span", type: "options", options: ["small", "large"] },
  { key: "video_url", label: "Video URL (YouTube/Vimeo)", full: true, hint: "https://…" },
  { key: "poster", label: "Poster image URL", full: true, hint: "https://….jpg" },
  { key: "desc", label: "Description", type: "textarea", full: true }
];

export default function WorksPage() {
  return (
    <ResourceManager
      title="Selected Works" kicker="Films & projects" previewHref="/#works"
      resource="works" publicGet="/api/content/works"
      emptyForm={empty} fields={fields}
      prepareNew={(list) => ({ ...empty, order: list.length + 1, index: String(list.length + 1).padStart(2, "0") })}
      renderItem={(w, { onEdit, onDelete, testid }) => (
        <div key={w.id} className="border border-[var(--line)] rounded-md overflow-hidden flex mb-5" data-testid={`work-row-${w.id}`}>
          <div className="w-40 sm:w-56 aspect-[4/3] relative bg-black shrink-0">
            {w.poster ? <img src={w.poster} alt={w.title} className="absolute inset-0 w-full h-full object-cover" /> : <div className="absolute inset-0 flex items-center justify-center font-mono text-[10px] uppercase text-[var(--ink-muted)]">No poster</div>}
          </div>
          <div className="p-5 flex-1 flex flex-col">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-display text-2xl md:text-3xl uppercase leading-[1]">{w.title}</div>
                <div className="mt-1 font-mono text-[10px] tracking-[0.28em] uppercase text-[var(--ink-muted)]">{w.client || "—"} · {w.year || "—"} · {w.category || "—"}</div>
                <div className="mt-1 font-mono text-[10px] tracking-[0.22em] uppercase text-[var(--ink-muted)]">{w.span} · #{w.order}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button onClick={onEdit} className="px-3 py-2 rounded-full border border-[var(--line)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors" data-testid={testid.edit}><Pencil size={14}/></button>
                <button onClick={onDelete} className="px-3 py-2 rounded-full border border-[var(--line)] hover:border-red-500 hover:text-red-500 transition-colors" data-testid={testid.delete}><Trash2 size={14}/></button>
              </div>
            </div>
          </div>
        </div>
      )}
    />
  );
}
