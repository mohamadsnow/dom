import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ErrorBox } from "../components/ui";

export default function Signup() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) return setError("الاسم خاصو يكون حرفين على الأقل.");
    if (!email.includes("@")) return setError("اكتب إيميل صحيح.");
    if (password.length < 6) return setError("كلمة السر خاصها تكون 6 حروف على الأقل.");
    setBusy(true);
    try {
      const { needsConfirmation } = await signUp(name.trim(), email.trim(), password);
      if (needsConfirmation) setInfo("تحقق من الإيميل ديالك وكليك على رابط التأكيد، من بعد سجل الدخول.");
      else navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 pt-24">
      <form onSubmit={onSubmit} className="glass glow-border w-full max-w-md space-y-5 p-8">
        <h1 className="text-3xl font-extrabold"><span className="grad-text">Create account</span></h1>
        {error && <ErrorBox message={error} />}
        {info && <div className="glass p-4 text-sm text-cyan">{info}</div>}
        <div className="space-y-2">
          <label htmlFor="name" className="label-muted">Display name</label>
          <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <label htmlFor="email" className="label-muted">Email</label>
          <input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        </div>
        <div className="space-y-2">
          <label htmlFor="password" className="label-muted">Password (6+ characters)</label>
          <input id="password" type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" required />
        </div>
        <button className="btn w-full justify-center" disabled={busy}>{busy ? "جاري التسجيل..." : "Create account"}</button>
        <p className="text-center text-sm text-[#8A93A8]">
          عندك حساب؟ <Link to="/login" className="text-cyan hover:underline">Sign in</Link>
        </p>
      </form>
    </div>
  );
}
