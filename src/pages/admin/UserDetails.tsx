import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getBankAccounts, getHistory, getUser, resetPin, setBlocked, userCode, type AppUser, type BankAccount, type Txn, type TxnType } from "../../service/userService";

const tabs: { key: TxnType; label: string }[] = [
  { key: "deposits", label: "Deposits" },
  { key: "withdrawals", label: "Withdrawals" },
  { key: "exchanges", label: "Exchanges" },
];
const box = "rounded-2xl border border-white/10 bg-[#0f0f0f] p-5";

export default function UserDetails() {
  const { uid = "" } = useParams();
  const [user, setUser] = useState<AppUser | null>(null);
  const [banks, setBanks] = useState<BankAccount[]>([]);
  const [history, setHistory] = useState<Record<TxnType, Txn[]>>({ deposits: [], withdrawals: [], exchanges: [] });
  const [tab, setTab] = useState<TxnType>("deposits");
  const [message, setMessage] = useState("");

  const fail = (e: { code?: string }) => setMessage(`Something went wrong (${e.code ?? "unknown"}).`);

  useEffect(() => {
    getUser(uid).then((u) => { setUser(u); if (!u) setMessage("User not found."); }).catch(fail);
    getBankAccounts(uid).then(setBanks).catch(fail);
    Promise.all(tabs.map((t) => getHistory(t.key, uid)))
      .then(([deposits, withdrawals, exchanges]) => setHistory({ deposits, withdrawals, exchanges }))
      .catch(fail);
  }, [uid]);

  const toggle = async () => {
    if (!user || !window.confirm(`${user.blocked ? "Unblock" : "Block"} this user?`)) return;
    try {
      await setBlocked(uid, !user.blocked);
      setUser({ ...user, blocked: !user.blocked });
    } catch (e) { fail(e as { code?: string }); }
  };

  const reset = async () => {
    if (!user || !window.confirm("Reset the transaction password? Confirm the user's identity first.")) return;
    try {
      await resetPin(uid);
      setUser({ ...user, hasPin: false });
      setMessage("Password reset. The user can set a new one.");
    } catch (e) { fail(e as { code?: string }); }
  };

  const rows = history[tab];
  const approved = (t: TxnType) => history[t].filter((r) => r.status === "success").reduce((s, r) => s + Number(r.amount), 0);
  const details: [string, string | number][] = user ? [
    ["Mobile", user.phone || "-"], ["User ID / own invite code", userCode(uid)], ["Invited by", user.inviteCode || "-"],
    ["Name", user.name || "-"], ["Balance (USDT)", user.balance ?? 0], ["Plan", user.plan || "-"],
    ["Joined", user.createdAt?.toDate().toLocaleString("en-IN") ?? "-"], ["Firebase UID", uid],
    ...tabs.map((t): [string, number] => [`Approved ${t.label.toLowerCase()} (USDT)`, approved(t.key)]),
  ] : [];

  return (
    <div className="space-y-4">
      <Link to="/admin/users" className="text-sm text-[#f5c542]">Back to users</Link>
      {message && <p role="status" className="text-sm text-[#ffd966]">{message}</p>}

      {user && (
        <>
          <section className={box}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-2xl font-semibold">{user.name || user.phone || "User"}</h1>
              <button onClick={toggle} className="rounded-xl border border-white/10 px-5 py-2">{user.blocked ? "Unblock" : "Block"}</button>
            </div>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {details.map(([label, value]) => (
                <div key={label}><dt className="text-xs text-neutral-400">{label}</dt><dd className="break-all">{value}</dd></div>
              ))}
            </dl>
          </section>

          <section className={`${box} flex flex-wrap items-center justify-between gap-3`}>
            <p>Transaction password: <b className={user.hasPin ? "text-green-300" : "text-neutral-400"}>{user.hasPin ? "Set" : "Not set"}</b></p>
            {user.hasPin && <button onClick={reset} className="rounded-xl border border-white/10 px-5 py-2 text-sm">Reset password</button>}
          </section>
        </>
      )}

      <section className={box}>
        <h2 className="mb-3 font-semibold">Bank accounts</h2>
        {!banks.length && <p className="text-sm text-neutral-400">No bank accounts</p>}
        {banks.map((b) => (
          <p key={b.id} className="border-t border-white/10 py-2 text-sm">{b.holder} · A/C {b.account} · IFSC {b.ifsc}</p>
        ))}
      </section>

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`rounded-xl px-4 py-2 text-sm ${tab === t.key ? "bg-[#f5c542] text-black" : "bg-white/5"}`}>
            {t.label} ({history[t.key].length})
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0f0f0f]">
        <table className="w-full whitespace-nowrap text-left text-sm">
          <thead className="text-neutral-400">
            <tr>{["Date", "USDT", "INR", "Status", "Details", "Order ID"].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-white/10">
                <td className="px-4 py-3">{r.createdAt?.toDate().toLocaleString("en-IN") ?? "-"}</td>
                <td className="px-4 py-3">{r.amount}</td>
                <td className="px-4 py-3">{r.inr ? `₹${r.inr.toFixed(2)} @ ${r.rate}` : "-"}</td>
                <td className="px-4 py-3 capitalize">{r.status ?? "-"}</td>
                <td className="px-4 py-3">{r.payout || r.address || (r.toAddress ? `${r.network} → ${r.toAddress}` : "-")}</td>
                <td className="px-4 py-3 font-mono text-xs">{r.id}</td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={6} className="px-4 py-6 text-center text-neutral-400">No records</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}