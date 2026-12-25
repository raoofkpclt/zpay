import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { AuthService, HOME_BY_ROLE, errorText } from "../../service/authService";
import { useAuth } from "../../context/AuthContext";
import Logo from "../../components/Logo";

const field =
  "flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 focus-within:border-[#f5c542] sm:rounded-2xl";
const input = "w-full min-w-0 bg-transparent py-3 text-base text-white placeholder-neutral-500 outline-none sm:py-3.5";
const link = "text-[13px] text-neutral-400 hover:text-[#ffd966]";

export default function AdminLogin() {
  const navigate = useNavigate();
  const { setProfile } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setError("");
    setNotice("");
    if (!email.trim() || !password) return setError("Enter your email and password.");
    setBusy(true);
    try {
      const p = await AuthService.login(email, password);
      setProfile(p);
      navigate(HOME_BY_ROLE[p.role], { replace: true });
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  const handleReset = async () => {
    setError("");
    setNotice("");
    if (!email.trim()) return setError("Enter your email first, then select Forgot password.");
    try {
      await AuthService.resetPassword(email);
      setNotice("If this email has an account, a reset link is on its way.");
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <main className="flex min-h-dvh flex-col bg-[#080808] px-4 py-6 text-neutral-100">
      <div className="m-auto grid w-full max-w-sm md:max-w-[920px] md:min-h-[560px] md:grid-cols-2 md:overflow-hidden md:rounded-[32px] md:border md:border-[#f5c542]/25 md:bg-[#0f0f0f] md:shadow-[0_30px_100px_-30px_rgba(245,197,66,0.25)]">
        <div className="flex flex-col items-center justify-center pb-6 md:bg-[#080808] md:p-9">
          <Logo className="w-40 md:w-72" />
          <p className="mt-3 text-xs tracking-[0.3em] text-[#f5c542] md:text-sm">ADMIN PANEL</p>
        </div>

        <form onSubmit={handleSubmit} noValidate
          className="flex flex-col justify-center gap-3 rounded-2xl border border-[#f5c542]/25 bg-[#0f0f0f] p-5 sm:gap-4 md:rounded-none md:border-0 md:px-12 md:py-10">
          <div className="mb-2 text-center md:text-left">
            <h1 className="text-2xl font-medium tracking-tight md:text-[30px]">Admin sign in</h1>
            <p className="mt-1 text-sm text-neutral-400">Use your admin email and password.</p>
          </div>

          <div className={field}>
            <input type="email" aria-label="Email" placeholder="Email" autoComplete="username"
              value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
          </div>
          <div className={field}>
            <input type={show ? "text" : "password"} aria-label="Password" placeholder="Password"
              autoComplete="current-password" value={password}
              onChange={(e) => setPassword(e.target.value)} className={input} />
            <button type="button" onClick={() => setShow((s) => !s)} className={`${link} shrink-0 py-2`}>
              {show ? "Hide" : "Show"}
            </button>
          </div>
          <button type="button" onClick={handleReset} className={`${link} self-end py-1`}>Forgot password?</button>

          {error && <p role="alert" className="rounded-xl bg-red-950/50 px-3.5 py-2.5 text-sm text-red-300">{error}</p>}
          {notice && <p role="status" className="rounded-xl bg-emerald-950/50 px-3.5 py-2.5 text-sm text-emerald-300">{notice}</p>}

          <button type="submit" disabled={busy}
            className="rounded-xl bg-gradient-to-r from-[#ffd966] via-[#f5c542] to-[#c8921a] py-3.5 text-[15px] font-semibold text-black hover:brightness-110 disabled:opacity-70 sm:rounded-2xl">
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </main>
  );
}