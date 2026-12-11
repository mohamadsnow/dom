import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { Loader2, AlertTriangle, Inbox } from "lucide-react";

export function Spinner({ label = "جاري التحميل..." }: { label?: string }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-[#8A93A8]" role="status">
      <Loader2 className="h-8 w-8 animate-spin text-cyan" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorBox({ message }: { message: string }) {
  return (
    <div className="alert-error flex items-center gap-2" role="alert">
      <AlertTriangle className="h-5 w-5 shrink-0 text-purple" />
      <span>{message}</span>
    </div>
  );
}

export function EmptyState({ title, text }: { title: string; text?: string }) {
  return (
    <div className="glass flex flex-col items-center gap-2 p-8 text-center">
      <Inbox className="h-10 w-10 text-purple" />
      <h3 className="text-lg font-bold">{title}</h3>
      {text && <p className="text-[#8A93A8]">{text}</p>}
    </div>
  );
}

// A page wrapper with a smooth entrance animation.
export function PageShell({ title, eyebrow, children }: { title: string; eyebrow?: string; children: ReactNode }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="mx-auto w-full max-w-6xl px-4 pb-16 pt-28 sm:px-6"
    >
      {eyebrow && <p className="mb-2 text-sm font-semibold uppercase tracking-[3px] text-cyan">{eyebrow}</p>}
      <h1 className="mb-8 text-3xl font-extrabold sm:text-4xl">
        <span className="grad-text">{title}</span>
      </h1>
      {children}
    </motion.section>
  );
}
