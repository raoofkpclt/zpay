import { useEffect, useState } from "react";
import { auth } from "../config/firebase";
import { publishCode } from "../service/authService";

export default function InviteCard() {
  const code = auth.currentUser?.uid.slice(0, 8).toUpperCase() ?? "";
  const link = `${window.location.origin}/register?code=${code}`;
  const [copied, setCopied] = useState("");

  useEffect(() => { publishCode(); }, []);

  const copy = async (text: string, what: string) => {
    try { await navigator.clipboard.writeText(text); setCopied(`${what} copied`); }
    catch { setCopied("Could not copy. Select the text instead."); }
  };

  return (
    <div className="space-y-3 rounded-2xl border border-[#f5c542]/25 bg-[#0f0f0f] p-5 text-white">
      <p className="text-sm text-neutral-400">Your invitation code</p>
      <p className="font-mono text-2xl font-bold tracking-widest text-[#ffd966]">{code}</p>
      <p className="break-all text-xs text-neutral-400">{link}</p>
      <div className="grid grid-cols-2 gap-2">
        <button onClick={() => copy(code, "Code")} className="rounded-xl border border-white/15 py-3 text-sm">Copy code</button>
        <button onClick={() => copy(link, "Link")} className="rounded-xl bg-[#f5c542] py-3 text-sm font-semibold text-black">Copy link</button>
      </div>
      {copied && <p role="status" className="text-sm text-emerald-300">{copied}</p>}
    </div>
  );
}
