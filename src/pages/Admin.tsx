import { useEffect, useState, type FormEvent } from "react";
import { Trash2, Plus } from "lucide-react";
import { api } from "../lib/api";
import { PageShell, Spinner, ErrorBox, EmptyState } from "../components/ui";

interface Stats { students: number; quiz_attempts: number; average_score_percent: number; lessons: number }
interface UserRow { id: string; display_name: string; created_at: string; user_roles: { role: string } | { role: string }[] | null }
interface Lesson { id: string; slug: string; title: string; summary: string; content_md: string; order_index: number }
interface QuestionRow { id: string; question: string; options: string[]; correct_index: number; explanation: string; order_index: number }

const QUIZ_ID = "22222222-0000-4000-8000-000000000001";

function roleOf(u: UserRow) {
  if (!u.user_roles) return "student";
  return Array.isArray(u.user_roles) ? u.user_roles[0]?.role ?? "student" : u.user_roles.role;
}

export default function Admin() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<UserRow[] | null>(null);
  const [lessons, setLessons] = useState<Lesson[] | null>(null);
  const [questions, setQuestions] = useState<QuestionRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // New lesson form
  const [lTitle, setLTitle] = useState("");
  const [lSlug, setLSlug] = useState("");
  const [lSummary, setLSummary] = useState("");
  const [lContent, setLContent] = useState("");
  // New question form
  const [qText, setQText] = useState("");
  const [qOptions, setQOptions] = useState("");
  const [qCorrect, setQCorrect] = useState(0);
  const [qExplain, setQExplain] = useState("");

  async function loadAll() {
    try {
      const [s, u, l, q] = await Promise.all([
        api<Stats>("/api/admin/stats"),
        api<UserRow[]>("/api/admin/users"),
        api<Lesson[]>("/api/admin/lessons"),
        api<QuestionRow[]>(`/api/admin/questions/${QUIZ_ID}`),
      ]);
      setStats(s); setUsers(u); setLessons(l); setQuestions(q);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load admin data."); }
  }
  useEffect(() => { loadAll(); }, []);

  function flash(text: string) { setMessage(text); setTimeout(() => setMessage(null), 2500); }

  async function addLesson(e: FormEvent) {
    e.preventDefault();
    try {
      await api("/api/admin/lessons", { method: "POST", body: JSON.stringify({ title: lTitle, slug: lSlug, summary: lSummary, content_md: lContent, order_index: (lessons?.length ?? 0) + 1 }) });
      setLTitle(""); setLSlug(""); setLSummary(""); setLContent("");
      flash("✔ الدرس تزاد"); await loadAll();
    } catch (err) { setError(err instanceof Error ? err.message : "Could not add the lesson."); }
  }

  async function deleteLesson(id: string) {
    if (!confirm("واش متأكد باغي تحذف هاد الدرس؟")) return;
    try { await api(`/api/admin/lessons/${id}`, { method: "DELETE" }); flash("✔ الدرس تحيد"); await loadAll(); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not delete."); }
  }

  async function addQuestion(e: FormEvent) {
    e.preventDefault();
    const options = qOptions.split("\n").map((o) => o.trim()).filter(Boolean);
    try {
      await api("/api/admin/questions", {
        method: "POST",
        body: JSON.stringify({ quiz_id: QUIZ_ID, question: qText, options, correct_index: qCorrect, explanation: qExplain, order_index: (questions?.length ?? 0) + 1 }),
      });
      setQText(""); setQOptions(""); setQCorrect(0); setQExplain("");
      flash("✔ السؤال تزاد"); await loadAll();
    } catch (err) { setError(err instanceof Error ? err.message : "Could not add the question."); }
  }

  async function deleteQuestion(id: string) {
    try { await api(`/api/admin/questions/${id}`, { method: "DELETE" }); flash("✔ السؤال تحيد"); await loadAll(); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not delete."); }
  }

  if (error && !stats) return <PageShell title="Admin"><ErrorBox message={error} /></PageShell>;
  if (!stats || !users || !lessons || !questions) return <PageShell title="Admin"><Spinner /></PageShell>;

  const field = "input";

  return (
    <PageShell eyebrow="Admin" title="Admin Dashboard">
      {error && <div className="mb-4"><ErrorBox message={error} /></div>}
      {message && <div className="glass glow-border mb-4 p-3 text-cyan">{message}</div>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Students", stats.students],
          ["Quiz attempts", stats.quiz_attempts],
          ["Average score", `${stats.average_score_percent}%`],
          ["Lessons", stats.lessons],
        ].map(([label, value]) => (
          <div key={String(label)} className="glass glow-border p-5">
            <p className="text-sm text-[#8A93A8]">{label}</p>
            <p className="text-3xl font-extrabold text-cyan">{value}</p>
          </div>
        ))}
      </div>

      {/* Users */}
      <h2 className="mb-3 mt-10 text-xl font-bold">Registered users</h2>
      {users.length === 0 ? <EmptyState title="ما كاين حتى user" /> : (
        <div className="glass overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-[#8A93A8]"><tr><th className="p-3">Name</th><th className="p-3">Role</th><th className="p-3">Joined</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-white/5">
                  <td className="p-3">{u.display_name}</td>
                  <td className="p-3"><span className={roleOf(u) === "admin" ? "text-purple" : "text-cyan"}>{roleOf(u)}</span></td>
                  <td className="p-3 text-[#8A93A8]">{new Date(u.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Lessons */}
      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="mb-3 text-xl font-bold">Lessons</h2>
          <ul className="space-y-2">
            {lessons.map((l) => (
              <li key={l.id} className="glass flex items-center justify-between gap-3 p-3">
                <span><b>{l.title}</b> <span className="text-xs text-[#8A93A8]">/{l.slug}</span></span>
                <button className="text-[#8A93A8] hover:text-purple" onClick={() => deleteLesson(l.id)} aria-label={`Delete ${l.title}`}><Trash2 className="h-4 w-4" /></button>
              </li>
            ))}
          </ul>
        </section>

        <form onSubmit={addLesson} className="glass glow-border space-y-3 p-5">
          <h3 className="flex items-center gap-2 font-bold"><Plus className="h-4 w-4 text-cyan" /> New lesson</h3>
          <input className={field} placeholder="Title" value={lTitle} onChange={(e) => setLTitle(e.target.value)} required minLength={2} />
          <input className={field} placeholder="slug (lowercase-with-dashes)" value={lSlug} onChange={(e) => setLSlug(e.target.value)} required pattern="[a-z0-9-]+" />
          <input className={field} placeholder="Summary" value={lSummary} onChange={(e) => setLSummary(e.target.value)} />
          <textarea className="code-area min-h-[6rem]" placeholder="Content" value={lContent} onChange={(e) => setLContent(e.target.value)} />
          <button className="btn">Add lesson</button>
        </form>
      </div>

      {/* Questions */}
      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="mb-3 text-xl font-bold">Quiz questions ({questions.length})</h2>
          <ul className="space-y-2">
            {questions.map((q) => (
              <li key={q.id} className="glass flex items-start justify-between gap-3 p-3 text-sm">
                <span><b>{q.order_index}. {q.question}</b><br /><span className="text-cyan">✔ {q.options[q.correct_index]}</span></span>
                <button className="text-[#8A93A8] hover:text-purple" onClick={() => deleteQuestion(q.id)} aria-label="Delete question"><Trash2 className="h-4 w-4" /></button>
              </li>
            ))}
          </ul>
        </section>

        <form onSubmit={addQuestion} className="glass glow-border space-y-3 p-5">
          <h3 className="flex items-center gap-2 font-bold"><Plus className="h-4 w-4 text-cyan" /> New question</h3>
          <input className={field} placeholder="Question (5+ characters)" value={qText} onChange={(e) => setQText(e.target.value)} required minLength={5} />
          <textarea className="code-area min-h-[6rem]" placeholder={"One option per line (2 to 6)"} value={qOptions} onChange={(e) => setQOptions(e.target.value)} required />
          <label className="label-muted block">Correct option number (starts at 0)
            <input type="number" min={0} className={`${field} mt-1`} value={qCorrect} onChange={(e) => setQCorrect(Number(e.target.value))} />
          </label>
          <input className={field} placeholder="Explanation" value={qExplain} onChange={(e) => setQExplain(e.target.value)} />
          <button className="btn">Add question</button>
        </form>
      </div>
    </PageShell>
  );
}
