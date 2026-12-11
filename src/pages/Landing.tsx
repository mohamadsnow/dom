import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Blocks, Code2, Trophy, ListChecks, GitBranch } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const features = [
  { icon: GitBranch, title: "DOM Tree تفاعلي", text: "كليك على أي node وشوف parent وchildren وsiblings." },
  { icon: Code2, title: "Code Playground", text: "اكتب HTML وCSS وJavaScript، وشوف النتيجة فالحين." },
  { icon: Trophy, title: "Quiz بالنتائج", text: "كل جواب عندو explanation، والنتيجة كتتسجل." },
  { icon: ListChecks, title: "Task List حقيقية", text: "مشروع عملي بـ DOM وevents مرتبط بحسابك." },
];

export default function Landing() {
  const { session } = useAuth();
  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-purple/30 blur-[120px]" />
        <div className="absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-cyan/20 blur-[120px]" />
      </div>

      <section className="mx-auto flex min-h-[90vh] max-w-6xl flex-col items-center justify-center px-6 pt-24 text-center">
        <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-4 text-sm font-semibold uppercase tracking-[4px] text-cyan">
          Web Development · Masterclass
        </motion.p>
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-5xl font-black leading-tight sm:text-7xl">
          Master the <span className="grad-text">DOM</span>
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-6 max-w-2xl text-lg text-[#8A93A8]">
          DOM (Document Object Model) هو اللي كيخلي الصفحات حية. تعلم كيفاش تختار، تبدل، وتسمع للأحداث، من خلال دروس، أمثلة، quiz، ومشروع عملي.
        </motion.p>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-10 flex flex-wrap justify-center gap-3">
          <Link to={session ? "/lessons" : "/signup"} className="btn">
            Start Learning <ArrowRight className="h-5 w-5" />
          </Link>
          <Link to="/presentation" className="btn btn-ghost">View Presentation</Link>
        </motion.div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <h2 className="mb-8 text-center text-3xl font-extrabold">شنو غادي تتعلم؟</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="glass glow-border p-6 transition hover:-translate-y-1"
            >
              <f.icon className="mb-4 h-8 w-8 text-cyan" />
              <h3 className="mb-2 text-lg font-bold">{f.title}</h3>
              <p className="text-sm text-[#8A93A8]">{f.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-6 pb-24">
        <div className="glass glow-border flex flex-col items-center gap-4 p-10 text-center">
          <Blocks className="h-10 w-10 text-purple" />
          <h2 className="text-2xl font-extrabold">أهداف الدرس</h2>
          <ul className="space-y-2 text-[#8A93A8]">
            <li>✔ تفهم شنو هو DOM وعلاش كيستعمل</li>
            <li>✔ تختار عناصر بـ querySelector</li>
            <li>✔ تبدل النص والكلاسات وتزيد وتحذف العناصر</li>
            <li>✔ تستعمل addEventListener</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
