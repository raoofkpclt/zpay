// import { useState, type FormEvent } from "react";
// import { Link, useSearchParams } from "react-router-dom";
// import { type ConfirmationResult } from "firebase/auth";
// import * as api from "../../service/authService";
// import Logo from "../../components/Logo";

// const box = "flex items-center gap-2 rounded-xl border border-white/10 bg-white/10 px-3 sm:px-4 focus-within:border-blue-500";
// const input = "w-full min-w-0 bg-transparent py-3 text-base text-white placeholder:text-slate-400 focus:outline-none";

// export default function AuthForm({ mode }: { mode: "login" | "register" }) {
//   const reg = mode === "register";
//   const [params] = useSearchParams();
//   const [phone, setPhone] = useState("");
//   const [otp, setOtp] = useState("");
//   const [invite, setInvite] = useState(params.get("code") ?? "");
//   const [confirm, setConfirm] = useState<ConfirmationResult | null>(null);
//   const [error, setError] = useState(() => sessionStorage.getItem("authError") ?? "");
//   const [busy, setBusy] = useState(false);

//   async function run(task: () => Promise<void>) {
//     sessionStorage.removeItem("authError");
//     setError("");
//     setBusy(true);
//     try { await task(); }
//     catch (e) { setError(api.errorText(e)); }
//     finally { setBusy(false); }
//   }
//   const send = () => run(async () => setConfirm(await api.sendOtp(phone)));
//   const submit = (e: FormEvent) => {
//     e.preventDefault();
//     if (confirm) run(() => api.verifyOtp(confirm, otp, reg ? invite.trim() : undefined));
//   };

//   return (
//     <main className="flex min-h-dvh flex-col bg-[#050a22] px-4 py-6 text-white">
//       <div className="m-auto w-full max-w-sm space-y-5 text-center">
//         <Logo />
//         <div>
//           <h1 className="text-2xl font-bold tracking-wider">{reg ? "WELCOME" : "WELCOME BACK"}</h1>
//           <p className="mt-1 text-sm text-slate-300">{reg ? "Sign up to get started" : "Log in to continue"}</p>
//         </div>
//         <form onSubmit={submit} className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-4 text-left">
//           <label className={box}>
//             <span className="font-semibold">+91</span>
//             <input className={input} type="tel" inputMode="numeric" autoComplete="tel-national" required
//               pattern="[0-9]{10}" maxLength={10} aria-label="Phone number" placeholder="Phone number" value={phone}
//               onChange={(e) => { setPhone(e.target.value.replace(/\D/g, "")); setConfirm(null); }} />
//           </label>
//           <div className={box}>
//             <input className={input} inputMode="numeric" autoComplete="one-time-code" required maxLength={6}
//               aria-label="OTP" placeholder="Enter OTP" value={otp}
//               onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} />
//             <button type="button" onClick={send} disabled={busy || phone.length !== 10}
//               className="shrink-0 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold disabled:opacity-40">
//               {confirm ? "Resend" : "Send OTP"}
//             </button>
//           </div>
//           {reg && (
//             <label className={box}>
//               <input className={input} required aria-label="Invitation code" placeholder="Invitation code"
//                 value={invite} onChange={(e) => setInvite(e.target.value.toUpperCase())} />
//             </label>
//           )}
//           {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
//           <button disabled={busy || !confirm}
//             className="w-full rounded-xl bg-blue-600 py-3 text-base font-semibold disabled:opacity-40">
//             {busy ? "Please wait…" : reg ? "Sign up" : "Log in"}
//           </button>
//         </form>
//         <div id="recaptcha" />
//         <Link to={reg ? "/login" : "/register"} className="block py-2 text-sm text-blue-400">
//           {reg ? "Already registered? Log in" : "New here? Sign up"}
//         </Link>
//       </div>
//     </main>
//   );
// }

import { useEffect, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { type ConfirmationResult } from "firebase/auth";
import * as api from "../../service/authService";
import { isApp } from "../../context/appMode";
import Logo from "../../components/Logo";

const box = "flex items-center gap-2 rounded-xl border border-white/10 bg-white/10 px-3 sm:px-4 focus-within:border-blue-500";
const input = "w-full min-w-0 bg-transparent py-3 text-base text-white placeholder:text-slate-400 focus:outline-none";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const reg = mode === "register";
  const [params] = useSearchParams();
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [invite, setInvite] = useState(params.get("code") ?? "");
  const [confirm, setConfirm] = useState<ConfirmationResult | null>(null);
  const [error, setError] = useState(() => sessionStorage.getItem("authError") ?? "");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (reg) api.getAppSettings().then((s) => setInvite((v) => v || s.defaultCode)).catch(() => {});
  }, [reg]);

  async function run(task: () => Promise<void>) {
    sessionStorage.removeItem("authError");
    setError("");
    setBusy(true);
    try { await task(); }
    catch (e) { setError(api.errorText(e)); }
    finally { setBusy(false); }
  }
  const send = () => run(async () => setConfirm(await api.sendOtp(phone)));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (confirm) run(() => api.verifyOtp(confirm, otp, reg ? invite.trim() : undefined));
  };

  return (
    <main className="flex min-h-dvh flex-col bg-[#050a22] px-4 py-6 text-white">
      <div className="m-auto w-full max-w-sm space-y-5 text-center">
        <Logo />
        <h1 className="text-2xl font-bold tracking-wider">{reg ? "WELCOME" : "WELCOME BACK"}</h1>
        <form onSubmit={submit} className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-4 text-left">
          <label className={box}>
            <span className="font-semibold">+91</span>
            <input className={input} type="tel" inputMode="numeric" autoComplete="tel-national" required
              pattern="[0-9]{10}" maxLength={10} aria-label="Phone number" placeholder="Phone number" value={phone}
              onChange={(e) => { setPhone(e.target.value.replace(/\D/g, "")); setConfirm(null); }} />
          </label>
          <div className={box}>
            <input className={input} inputMode="numeric" autoComplete="one-time-code" required maxLength={6}
              aria-label="OTP" placeholder="Enter OTP" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} />
            <button type="button" onClick={send} disabled={busy || phone.length !== 10}
              className="shrink-0 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold disabled:opacity-40">
              {confirm ? "Resend" : "Send OTP"}
            </button>
          </div>
          {reg && (
            <label className={box}>
              <input className={input} required aria-label="Invitation code" placeholder="Invitation code"
                value={invite} onChange={(e) => setInvite(e.target.value.toUpperCase())} />
            </label>
          )}
          {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
          <button disabled={busy || !confirm} className="w-full rounded-xl bg-blue-600 py-3 font-semibold disabled:opacity-40">
            {busy ? "Please wait…" : reg ? "Sign up" : "Log in"}
          </button>
        </form>
        <div id="recaptcha" />
        {!isApp() && (
          <Link to={reg ? "/login" : "/register"} className="block py-2 text-sm text-blue-400">
            {reg ? "Already registered? Log in" : "New here? Sign up"}
          </Link>
        )}
      </div>
    </main>
  );
}
