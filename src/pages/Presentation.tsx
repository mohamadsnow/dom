import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Maximize, LayoutGrid, NotebookPen, ChevronLeft, ChevronRight, Timer, X } from "lucide-react";
import { slides } from "../data/slides";
import DomTreeExplorer from "../components/DomTreeExplorer";

export default function Presentation() {
  const [index, setIndex] = useState(0);
  const [showNotes, setShowNotes] = useState(false);
  const [showOverview, setShowOverview] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const total = slides.length;
  const slide = slides[index];

  const go = useCallback((n: number) => setIndex(Math.max(0, Math.min(total - 1, n))), [total]);
  const next = useCallback(() => go(index + 1), [go, index]);
  const prev = useCallback(() => go(index - 1), [go, index]);

  // Timer
  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      if (target.tagName === "TEXTAREA" || target.tagName === "INPUT") return;
      if (["ArrowRight", " ", "PageDown"].includes(e.key)) { e.preventDefault(); next(); }
      else if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); prev(); }
      else if (e.key === "Home") go(0);
      else if (e.key === "End") go(total - 1);
      else if (e.key.toLowerCase() === "n") setShowNotes((v) => !v);
      else if (e.key.toLowerCase() === "o") setShowOverview((v) => !v);
      else if (e.key.toLowerCase() === "f") toggleFullscreen();
      else if (e.key === "Escape") { setShowOverview(false); setShowNotes(false); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, go, total]);

  function toggleFullscreen() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  }

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <section className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 pb-28 pt-24 sm:px-6">
      {/* Progress + top controls */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-sm text-[#8A93A8]">
        <div className="flex items-center gap-2"><Timer className="h-4 w-4 text-cyan" /> <span className="font-mono">{mm}:{ss}</span></div>
        <span className="font-mono">{index + 1} / {total}</span>
        <div className="flex gap-2">
          <button className="glass p-2 hover:text-cyan" onClick={() => setShowOverview(true)} aria-label="Slide overview (O)"><LayoutGrid className="h-4 w-4" /></button>
          <button className="glass p-2 hover:text-cyan" onClick={() => setShowNotes((v) => !v)} aria-label="Speaker notes (N)"><NotebookPen className="h-4 w-4" /></button>
          <button className="glass p-2 hover:text-cyan" onClick={toggleFullscreen} aria-label="Fullscreen (F)"><Maximize className="h-4 w-4" /></button>
        </div>
      </div>
      <div className="mb-8 h-1 w-full overflow-hidden rounded-full bg-white/5">
        <motion.div className="h-full bg-gradient-to-r from-purple to-cyan" animate={{ width: `${((index + 1) / total) * 100}%` }} transition={{ duration: 0.4 }} />
      </div>

      {/* Slide */}
      <div className="relative flex flex-1 items-center">
        <AnimatePresence mode="wait">
          <motion.article
            key={index}
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -60 }}
            transition={{ duration: 0.4 }}
            className="glass glow-border w-full p-6 sm:p-10"
            aria-live="polite"
          >
            <p className="mb-2 text-sm font-semibold uppercase tracking-[3px] text-cyan">{slide.eyebrow}</p>
            <h2 className="mb-6 text-3xl font-extrabold sm:text-5xl"><span className="grad-text">{slide.title}</span></h2>

            {slide.visual === "tree" ? (
              <DomTreeExplorer />
            ) : (
              <ul className="space-y-3 text-lg sm:text-xl">
                {slide.body.map((line) => (
                  <li key={line} className="flex gap-3"><span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-cyan shadow-neonCyan" />{line}</li>
                ))}
              </ul>
            )}

            {slide.visual === "steps" && (
              <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
                {["Download", "Parse", "Nodes", "Render"].map((s, i) => (
                  <motion.div key={s} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.15 }} className="glass p-4 text-center">
                    <span className="mx-auto mb-2 grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-purple to-cyan font-bold text-midnight">{i + 1}</span>
                    <p className="font-bold">{s}</p>
                  </motion.div>
                ))}
              </div>
            )}

            {slide.code && (
              <motion.pre initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-8 overflow-x-auto rounded-xl border border-cyan/25 bg-[#050812] p-5 font-mono text-sm text-[#7EE7A1] sm:text-base">
                <code>{slide.code}</code>
              </motion.pre>
            )}
          </motion.article>
        </AnimatePresence>
      </div>

      {/* Speaker notes */}
      <AnimatePresence>
        {showNotes && (
          <motion.aside
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
            className="glass fixed bottom-28 right-4 z-30 w-[min(360px,calc(100vw-2rem))] border-purple p-5 shadow-neonPurple"
            aria-label="Speaker notes"
          >
            <div className="mb-2 flex items-center justify-between text-purple"><b>Speaker Notes</b>
              <button onClick={() => setShowNotes(false)} aria-label="Close notes"><X className="h-4 w-4" /></button>
            </div>
            <p className="leading-relaxed">{slide.notes}</p>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Overview */}
      <AnimatePresence>
        {showOverview && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-midnight/95 p-6" onClick={() => setShowOverview(false)}>
            <div className="grid w-full max-w-5xl grid-cols-2 gap-3 md:grid-cols-5" onClick={(e) => e.stopPropagation()}>
              {slides.map((s, i) => (
                <button key={s.title} onClick={() => { go(i); setShowOverview(false); }} className={`glass p-4 text-left transition hover:-translate-y-1 ${i === index ? "glow-border" : ""}`}>
                  <span className="font-mono text-cyan">{String(i + 1).padStart(2, "0")}</span>
                  <p className="mt-1 text-sm font-semibold">{s.title}</p>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom controls */}
      <nav className="glass fixed bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 p-2" aria-label="Slide controls">
        <button className="btn btn-ghost !py-2" onClick={prev} disabled={index === 0}><ChevronLeft className="h-5 w-5" /> Prev</button>
        <span className="min-w-16 text-center font-mono text-sm text-[#8A93A8]">{index + 1}/{total}</span>
        <button className="btn !py-2" onClick={next} disabled={index === total - 1}>Next <ChevronRight className="h-5 w-5" /></button>
      </nav>

      <p className="fixed bottom-2 left-4 hidden text-xs text-[#8A93A8] md:block">← → Space · N notes · O overview · F fullscreen</p>
    </section>
  );
}
