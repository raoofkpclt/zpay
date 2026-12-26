import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { getAppSettings } from "../../service/authService";
import { isApp } from "../../context/appMode";
import Logo from "../../components/Logo";

const card = "rounded-2xl border border-white/10 bg-[#111318] p-5";
const gold = "inline-block rounded-xl bg-[#f5c542] px-8 py-3 font-semibold text-black";
const sections: [string, [string, string][]][] = [
  ["How it works", [
    ["1. Register", "Sign up with your mobile number, an OTP and an invitation code."],
    ["2. Deposit USDT", "Send USDT (TRC-20) to the address shown. Your balance updates after we confirm it."],
    ["3. Exchange to INR", "Choose an amount and bank account. We review the order and send the rupees."],
  ]],
  ["Your account", [
    ["OTP login", "Only your registered mobile number can sign in."],
    ["Clear rate", "See the INR rate before you confirm an exchange."],
    ["Full history", "Track every deposit and exchange with its status."],
  ]],
  ["Opportunities", [
    ["Invite friends", "Share your own invitation code and see who joined your team."],
    ["One place", "Manage your balance, bank accounts and orders on web or mobile."],
  ]],
];

export default function Welcome() {
  const [code, setCode] = useState("");
  useEffect(() => { getAppSettings().then((s) => setCode(s.defaultCode)).catch(() => {}); }, []);
  if (isApp()) return <Navigate to="/login" replace />;
  const register = code ? `/register?code=${code}` : "/register";

  return (
    <main className="min-h-dvh bg-[#07080a] px-4 py-10 text-white">
      <div className="mx-auto max-w-4xl space-y-12">
        <header className="space-y-4 text-center">
          <div className="flex justify-center"><Logo /></div>
          <h1 className="text-3xl font-bold md:text-5xl">Welcome to <span className="text-[#f5c542]">ZPay</span></h1>
          <p className="text-neutral-300">Your partner for exchanging USDT into INR. Deposit, choose your bank account and follow each order.</p>
          {code && <p className="text-sm text-neutral-400">Invitation code: <b className="font-mono text-lg text-[#ffd966]">{code}</b></p>}
          <Link to={register} className={gold}>Register now</Link>
          <Link to="/login" className="block text-sm text-[#f5c542]">Already registered? Log in</Link>
        </header>
        {sections.map(([title, items]) => (
          <section key={title}>
            <h2 className="mb-4 text-2xl font-semibold">{title}</h2>
            <div className="grid gap-3 md:grid-cols-3">
              {items.map(([h, text]) => (
                <div key={h} className={card}><h3 className="font-semibold text-[#ffd966]">{h}</h3><p className="mt-2 text-sm text-neutral-400">{text}</p></div>
              ))}
            </div>
          </section>
        ))}
        <footer className="border-t border-white/10 pt-4 text-xs text-neutral-500">
          Crypto assets carry risk, and crypto transfers cannot be reversed. ZPay does not promise profits or returns. You are responsible for any tax due.
        </footer>
      </div>
    </main>
  );
}
