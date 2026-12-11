import type { ReactNode } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const publicLinks = [
  { to: "/presentation", label: "Presentation" },
  { to: "/tree", label: "DOM Tree" },
  { to: "/playground", label: "Playground" },
];
const memberLinks = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/lessons", label: "Lessons" },
  { to: "/quiz", label: "Quiz" },
  { to: "/tasks", label: "Tasks" },
];

export function Layout({ children }: { children: ReactNode }) {
  const { session, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  // Build a NEW array (never change publicLinks itself, it is shared).
  const links = [
    ...(session ? memberLinks : []),
    ...publicLinks,
    ...(profile?.role === "admin" ? [{ to: "/admin", label: "Admin" }] : []),
  ];

  async function handleSignOut() {
    await signOut();
    navigate("/");
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-semibold transition ${
      isActive ? "bg-purple/20 text-cyan shadow-neonCyan" : "text-[#8A93A8] hover:text-cyan"
    }`;

  return (
    <div className="min-h-screen">
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/5 bg-midnight/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" className="text-lg font-extrabold">
            DOM <span className="text-cyan">Masterclass</span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={linkClass}>{l.label}</NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            {session ? (
              <>
                <span className="text-sm text-[#8A93A8]">{profile?.display_name}</span>
                <button className="btn-ghost btn !py-2" onClick={handleSignOut}>
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-ghost btn !py-2">Sign in</Link>
                <Link to="/signup" className="btn !py-2">Start learning</Link>
              </>
            )}
          </div>

          <button
            className="glass p-2 lg:hidden"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {open && (
          <nav className="glass mx-4 mb-3 flex flex-col gap-1 p-3 lg:hidden" aria-label="Mobile navigation">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={linkClass} onClick={() => setOpen(false)}>{l.label}</NavLink>
            ))}
            {session ? (
              <button className="btn-ghost btn mt-2 justify-center" onClick={handleSignOut}>Sign out</button>
            ) : (
              <Link to="/login" className="btn mt-2 justify-center" onClick={() => setOpen(false)}>Sign in</Link>
            )}
          </nav>
        )}
      </header>

      <main>{children}</main>

      <footer className="border-t border-white/5 py-6 text-center text-sm text-[#8A93A8]">
        DOM Masterclass · Built with React, Express and Supabase
      </footer>
    </div>
  );
}
