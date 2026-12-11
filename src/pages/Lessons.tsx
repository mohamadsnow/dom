import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Circle } from "lucide-react";
import { api } from "../lib/api";
import { PageShell, Spinner, ErrorBox, EmptyState } from "../components/ui";

interface Lesson {
  id: string;
  title: string;
  summary: string;
  content_md: string;
  completed_at: string | null;
}

export default function Lessons() {
  const [lessons, setLessons] = useState<Lesson[] | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const data = await api<Lesson[]>("/api/lessons");
      setLessons(data);
      setSelectedId((cur) => cur ?? data[0]?.id ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load lessons.");
    }
  }

  useEffect(() => { load(); }, []);

  const selected = lessons?.find((l) => l.id === selectedId) ?? null;

  async function markComplete() {
    if (!selected) return;
    setBusy(true);
    try {
      await api(`/api/lessons/${selected.id}/complete`, { method: "POST" });
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save progress.");
    } finally {
      setBusy(false);
    }
  }

  if (error) return <PageShell title="Lessons"><ErrorBox message={error} /></PageShell>;
  if (!lessons) return <PageShell title="Lessons"><Spinner /></PageShell>;
  if (lessons.length === 0) return <PageShell title="Lessons"><EmptyState title="ما كاين حتى درس" text="Admin خاصو يزيد الدروس." /></PageShell>;

  const doneCount = lessons.filter((l) => l.completed_at).length;

  return (
    <PageShell eyebrow={`${doneCount} / ${lessons.length} مكتملين`} title="Lessons">
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <ul className="space-y-3">
          {lessons.map((l) => (
            <li key={l.id}>
              <button
                onClick={() => setSelectedId(l.id)}
                className={`glass flex w-full items-center gap-3 p-4 text-left transition hover:border-cyan ${l.id === selectedId ? "glow-border" : ""}`}
              >
                {l.completed_at ? <CheckCircle2 className="h-5 w-5 shrink-0 text-cyan" /> : <Circle className="h-5 w-5 shrink-0 text-[#8A93A8]" />}
                <span className="font-semibold">{l.title}</span>
              </button>
            </li>
          ))}
        </ul>

        {selected && (
          <article className="glass glow-border space-y-5 p-6 sm:p-8">
            <h2 className="text-2xl font-extrabold">{selected.title}</h2>
            <p className="text-[#8A93A8]">{selected.summary}</p>
            <pre className="whitespace-pre-wrap rounded-xl bg-[#050812] p-5 font-sans text-base leading-relaxed">{selected.content_md || "الدرس فارغ حاليا."}</pre>
            <div className="flex flex-wrap items-center gap-3">
              <button className="btn" onClick={markComplete} disabled={busy || !!selected.completed_at}>
                {selected.completed_at ? "✔ Completed" : busy ? "جاري الحفظ..." : "Mark as completed"}
              </button>
              <Link to="/quiz" className="btn btn-ghost">Take the quiz</Link>
            </div>
          </article>
        )}
      </div>
    </PageShell>
  );
}
