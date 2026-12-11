import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Award, BookOpen, ListChecks, Trophy, ArrowRight } from "lucide-react";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { PageShell, Spinner, ErrorBox } from "../components/ui";

interface Dash {
  lessons: { total: number; completed: number; next: { id: string; title: string } | null };
  quiz: { attempts: number; total_score: number; total_possible: number; recent: { score: number; total: number; created_at: string }[] };
  tasks: { total: number; done: number };
  achievements: { earned_at: string; achievements: { code: string; title: string; description: string } | null }[];
}

function Stat({ icon: Icon, label, value, delay }: { icon: typeof Award; label: string; value: string; delay: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }} className="glass glow-border p-5">
      <Icon className="mb-3 h-6 w-6 text-cyan" />
      <p className="text-sm text-[#8A93A8]">{label}</p>
      <p className="text-3xl font-extrabold">{value}</p>
    </motion.div>
  );
}

export default function Dashboard() {
  const { profile } = useAuth();
  const [data, setData] = useState<Dash | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<Dash>("/api/dashboard").then(setData).catch((e: Error) => setError(e.message));
  }, []);

  if (error) return <PageShell title="Dashboard"><ErrorBox message={error} /></PageShell>;
  if (!data) return <PageShell title="Dashboard"><Spinner /></PageShell>;

  const pct = data.lessons.total ? Math.round((data.lessons.completed / data.lessons.total) * 100) : 0;

  return (
    <PageShell eyebrow={`مرحبا ${profile?.display_name ?? ""}`} title="Student Dashboard">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={BookOpen} label="Lessons completed" value={`${data.lessons.completed}/${data.lessons.total}`} delay={0} />
        <Stat icon={Trophy} label="Total quiz score" value={`${data.quiz.total_score}/${data.quiz.total_possible}`} delay={0.08} />
        <Stat icon={ListChecks} label="Tasks done" value={`${data.tasks.done}/${data.tasks.total}`} delay={0.16} />
        <Stat icon={Award} label="Achievements" value={String(data.achievements.length)} delay={0.24} />
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        <div className="glass p-6 lg:col-span-2">
          <div className="mb-3 flex justify-between text-sm">
            <span className="font-bold">Course progress</span>
            <span className="font-mono text-cyan">{pct}%</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/5">
            <motion.div className="h-full bg-gradient-to-r from-purple to-cyan" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8 }} />
          </div>

          {data.lessons.next ? (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan/30 p-4">
              <div>
                <p className="text-sm text-[#8A93A8]">Continue learning</p>
                <p className="font-bold">{data.lessons.next.title}</p>
              </div>
              <Link to="/lessons" className="btn">Continue <ArrowRight className="h-4 w-4" /></Link>
            </div>
          ) : (
            <p className="mt-6 text-cyan">🎉 كملتي كاع الدروس!</p>
          )}

          <h3 className="mb-3 mt-8 font-bold">Recent quiz results</h3>
          {data.quiz.recent.length === 0 ? (
            <p className="text-sm text-[#8A93A8]">ما كاين حتى نتيجة. <Link to="/quiz" className="text-cyan hover:underline">جرب الـ quiz</Link></p>
          ) : (
            <ul className="space-y-2 text-sm">
              {data.quiz.recent.map((a, i) => (
                <li key={i} className="flex justify-between rounded-lg bg-white/[0.03] px-3 py-2">
                  <span className="text-[#8A93A8]">{new Date(a.created_at).toLocaleString()}</span>
                  <span className="font-mono text-cyan">{a.score}/{a.total}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="glass p-6">
          <h3 className="mb-4 font-bold">Achievements</h3>
          {data.achievements.length === 0 ? (
            <p className="text-sm text-[#8A93A8]">ما عندكش achievements بعد. جرب الـ quiz!</p>
          ) : (
            <ul className="space-y-3">
              {data.achievements.map((a, i) => (
                <li key={i} className="rounded-xl border border-purple/40 p-3">
                  <p className="font-bold text-purple">{a.achievements?.title}</p>
                  <p className="text-sm text-[#8A93A8]">{a.achievements?.description}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </PageShell>
  );
}
