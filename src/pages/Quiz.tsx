import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { api } from "../lib/api";
import { PageShell, Spinner, ErrorBox } from "../components/ui";

// The quiz id from supabase/seed.sql
const QUIZ_ID = "22222222-0000-4000-8000-000000000001";

interface Question { id: string; question: string; options: string[] }
interface QuizData { title: string; questions: Question[] }
interface Feedback { correct: boolean; correct_index: number; explanation: string }
interface Result { score: number; total: number; results: { question: string; correct: boolean; explanation: string }[] }
interface Attempt { id: string; score: number; total: number; created_at: string }

export default function Quiz() {
  const [quiz, setQuiz] = useState<QuizData | null>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [chosen, setChosen] = useState<number | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function loadAttempts() {
    setAttempts(await api<Attempt[]>("/api/quiz/attempts/me"));
  }

  useEffect(() => {
    api<QuizData>(`/api/quiz/${QUIZ_ID}`).then(setQuiz).catch((e: Error) => setError(e.message));
    loadAttempts().catch(() => undefined);
  }, []);

  const current = quiz?.questions[index];
  const progress = useMemo(() => (quiz ? (index / quiz.questions.length) * 100 : 0), [index, quiz]);

  // Immediate feedback: ask the server if THIS answer is right.
  async function choose(option: number) {
    if (!current || feedback || busy) return;
    setBusy(true);
    setChosen(option);
    try {
      const fb = await api<Feedback>(`/api/quiz/${QUIZ_ID}/questions/${current.id}/check`, {
        method: "POST",
        body: JSON.stringify({ answer: option }),
      });
      setFeedback(fb);
      setAnswers((prev) => [...prev, option]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not check the answer.");
    } finally {
      setBusy(false);
    }
  }

  async function next() {
    if (!quiz) return;
    if (index < quiz.questions.length - 1) {
      setIndex((i) => i + 1);
      setFeedback(null);
      setChosen(null);
      return;
    }
    // Last question: the server scores ALL answers and saves the attempt.
    setBusy(true);
    try {
      const res = await api<Result>(`/api/quiz/${QUIZ_ID}/attempts`, {
        method: "POST",
        body: JSON.stringify({ answers }),
      });
      setResult(res);
      await loadAttempts();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save the result.");
    } finally {
      setBusy(false);
    }
  }

  function restart() {
    setIndex(0); setAnswers([]); setFeedback(null); setChosen(null); setResult(null);
  }

  if (error) return <PageShell title="Quiz"><ErrorBox message={error} /></PageShell>;
  if (!quiz) return <PageShell title="Quiz"><Spinner /></PageShell>;

  return (
    <PageShell eyebrow={quiz.title} title="DOM Quiz">
      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="glass glow-border p-6 sm:p-8">
          {!result && current && (
            <motion.div key={current.id} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} className="space-y-5">
              <div className="flex justify-between text-sm text-[#8A93A8]">
                <span>Question {index + 1} / {quiz.questions.length}</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/5">
                <div className="h-full bg-gradient-to-r from-purple to-cyan transition-all" style={{ width: `${progress}%` }} />
              </div>
              <h2 className="text-xl font-bold sm:text-2xl">{current.question}</h2>

              <div className="grid gap-3">
                {current.options.map((opt, i) => {
                  const isCorrect = feedback && i === feedback.correct_index;
                  const isWrong = feedback && chosen === i && !feedback.correct;
                  return (
                    <button
                      key={opt}
                      onClick={() => choose(i)}
                      disabled={!!feedback || busy}
                      className={`rounded-xl border px-4 py-3 text-left transition disabled:cursor-default ${
                        isCorrect ? "border-cyan bg-cyan/10 shadow-neonCyan"
                        : isWrong ? "border-purple bg-purple/15"
                        : "border-white/10 bg-white/[0.03] hover:border-cyan"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {feedback && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass p-4">
                  <p className={`mb-1 font-bold ${feedback.correct ? "text-cyan" : "text-purple"}`}>
                    {feedback.correct ? "✔ صحيح!" : "✘ غالط"}
                  </p>
                  <p className="text-[#8A93A8]">{feedback.explanation}</p>
                </motion.div>
              )}

              <button className="btn" onClick={next} disabled={!feedback || busy}>
                {index === quiz.questions.length - 1 ? "Finish & save" : "Next question"}
              </button>
            </motion.div>
          )}

          {result && (
            <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="space-y-5 text-center">
              <p className="text-sm uppercase tracking-[3px] text-cyan">Results</p>
              <p className="text-6xl font-black"><span className="grad-text">{result.score}/{result.total}</span></p>
              <p className="text-[#8A93A8]">
                {result.score === result.total ? "مبروك! 10/10 🎉" : "عاود شوف الدرس وجرب مرة أخرى."}
              </p>
              <ol className="space-y-2 text-left text-sm">
                {result.results.map((r, i) => (
                  <li key={i} className="glass p-3">
                    <span className={r.correct ? "text-cyan" : "text-purple"}>{r.correct ? "✔" : "✘"}</span> {r.question}
                  </li>
                ))}
              </ol>
              <button className="btn" onClick={restart}>Try again</button>
            </motion.div>
          )}
        </div>

        <aside className="glass p-6">
          <h3 className="mb-4 font-bold">Previous attempts</h3>
          {attempts.length === 0 ? (
            <p className="text-sm text-[#8A93A8]">ما عندكش محاولات بعد.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {attempts.map((a) => (
                <li key={a.id} className="flex justify-between rounded-lg bg-white/[0.03] px-3 py-2">
                  <span className="text-[#8A93A8]">{new Date(a.created_at).toLocaleDateString()}</span>
                  <span className="font-mono text-cyan">{a.score}/{a.total}</span>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </PageShell>
  );
}
