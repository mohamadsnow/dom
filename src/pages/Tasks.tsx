import { useEffect, useMemo, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Trash2 } from "lucide-react";
import { api } from "../lib/api";
import { PageShell, Spinner, ErrorBox, EmptyState } from "../components/ui";

interface Task { id: string; title: string; is_done: boolean; created_at: string }
type Filter = "all" | "pending" | "done";

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [title, setTitle] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [error, setError] = useState<string | null>(null);

  async function load() {
    try { setTasks(await api<Task[]>("/api/tasks")); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not load tasks."); }
  }
  useEffect(() => { load(); }, []);

  const visible = useMemo(() => {
    if (!tasks) return [];
    if (filter === "pending") return tasks.filter((t) => !t.is_done);
    if (filter === "done") return tasks.filter((t) => t.is_done);
    return tasks;
  }, [tasks, filter]);

  async function addTask(e: FormEvent) {
    e.preventDefault();
    const clean = title.trim();
    if (!clean) return;
    try {
      const created = await api<Task>("/api/tasks", { method: "POST", body: JSON.stringify({ title: clean }) });
      setTasks((prev) => [created, ...(prev ?? [])]);
      setTitle("");
    } catch (err) { setError(err instanceof Error ? err.message : "Could not add the task."); }
  }

  async function toggle(task: Task) {
    try {
      const updated = await api<Task>(`/api/tasks/${task.id}`, { method: "PATCH", body: JSON.stringify({ is_done: !task.is_done }) });
      setTasks((prev) => prev?.map((t) => (t.id === updated.id ? updated : t)) ?? null);
    } catch (err) { setError(err instanceof Error ? err.message : "Could not update the task."); }
  }

  async function remove(task: Task) {
    try {
      await api(`/api/tasks/${task.id}`, { method: "DELETE" });
      setTasks((prev) => prev?.filter((t) => t.id !== task.id) ?? null);
    } catch (err) { setError(err instanceof Error ? err.message : "Could not delete the task."); }
  }

  if (!tasks && !error) return <PageShell title="Task List"><Spinner /></PageShell>;

  const doneCount = tasks?.filter((t) => t.is_done).length ?? 0;

  return (
    <PageShell eyebrow={`${doneCount} / ${tasks?.length ?? 0} مكتملين`} title="Task List">
      {error && <div className="mb-4"><ErrorBox message={error} /></div>}

      <form onSubmit={addTask} className="mb-6 flex gap-3">
        <input className="input" placeholder="اكتب مهمة جديدة..." value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} aria-label="New task title" />
        <button className="btn shrink-0" disabled={!title.trim()}>Add</button>
      </form>

      <div className="mb-5 flex gap-2" role="group" aria-label="Filter tasks">
        {(["all", "pending", "done"] as Filter[]).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={`btn !py-2 ${filter === f ? "" : "btn-ghost"}`}>
            {f === "all" ? "All" : f === "pending" ? "Pending" : "Done"}
          </button>
        ))}
      </div>

      {tasks && visible.length === 0 && (
        <EmptyState title={tasks.length === 0 ? "ما كاين حتى مهمة" : "ما كاين حتى مهمة فهاد الفلتر"} text="زيد مهمة من الحقل فوق." />
      )}

      <ul className="space-y-3">
        <AnimatePresence initial={false}>
          {visible.map((t) => (
            <motion.li
              key={t.id}
              layout
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: 30 }}
              className="glass flex items-center gap-3 p-4"
            >
              <input
                type="checkbox"
                className="h-5 w-5 accent-[#08D9F5]"
                checked={t.is_done}
                onChange={() => toggle(t)}
                aria-label={`Mark "${t.title}" as ${t.is_done ? "pending" : "done"}`}
              />
              <span className={`flex-1 ${t.is_done ? "text-[#8A93A8] line-through" : ""}`}>{t.title}</span>
              <button onClick={() => remove(t)} className="rounded-lg p-2 text-[#8A93A8] transition hover:text-purple" aria-label={`Delete "${t.title}"`}>
                <Trash2 className="h-4 w-4" />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </PageShell>
  );
}
