import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ErrorBox } from "../components/ui";

export default function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email.includes("@")) return setError("اكتب إيميل صحيح.");
    if (password.length < 6) return setError("كلمة السر خاصها تكون 6 حروف على الأقل.");
    setBusy(true);
    try {
      await signIn(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 pt-24">
      <form onSubmit={onSubmit} className="glass glow-border w-full max-w-md space-y-5 p-8">
        <h1 className="text-3xl font-extrabold"><span className="grad-text">Sign in</span></h1>
        {error && <ErrorBox message={error} />}
        <div className="space-y-2">
          <label htmlFor="email" className="label-muted">Email</label>
          <input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        </div>
        <div className="space-y-2">
          <label htmlFor="password" className="label-muted">Password</label>
          <input id="password" type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </div>
        <button className="btn w-full justify-center" disabled={busy}>{busy ? "جاري الدخول..." : "Sign in"}</button>
        <p className="text-center text-sm text-[#8A93A8]">
          ما عندكش حساب؟ <Link to="/signup" className="text-cyan hover:underline">Sign up</Link>
        </p>
      </form>
    </div>
  );
}
