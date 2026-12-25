import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getHistory, getUser, setBlocked, type AppUser, type Txn, type TxnType } from "../../service/userService";

const tabs: { key: TxnType; label: string }[] = [
  { key: "deposits", label: "Deposits" },
  { key: "withdrawals", label: "Withdrawals" },
  { key: "exchanges", label: "Exchanges" },
];

export default function UserDetails() {
  const { uid = "" } = useParams();
  const [user, setUser] = useState<AppUser | null>(null);
  const [tab, setTab] = useState<TxnType>("deposits");
  const [rows, setRows] = useState<Txn[]>([]);
  const [message, setMessage] = useState("");

  const fail = (e: { code?: string }) => setMessage(`Something went wrong (${e.code ?? "unknown"}).`);

  useEffect(() => {
    getUser(uid).then((u) => { setUser(u); if (!u) setMessage("User not found."); }).catch(fail);
  }, [uid]);

  useEffect(() => {
    let active = true;
    setRows([]);
    getHistory(tab, uid).then((r) => active && setRows(r)).catch(fail);
    return () => { active = false; };
  }, [tab, uid]);

  const toggle = async () => {
    if (!user || !window.confirm(`${user.blocked ? "Unblock" : "Block"} this user?`)) return;
    try {
      await setBlocked(uid, !user.blocked);
      setUser({ ...user, blocked: !user.blocked });
    } catch (e) {
      fail(e as { code?: string });
    }
  };

  return (
    <div className="space-y-4">
      <Link to="/admin/users" className="text-sm text-[#f5c542]">Back to users</Link>
      {message && <p role="status" className="text-sm text-[#ffd966]">{message}</p>}

      {user && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#f5c542]/20 bg-[#0f0f0f] p-5">
          <div>
            <h1 className="text-2xl font-semibold">{user.name || user.phone || "User"}</h1>
            <p className="text-sm text-neutral-400">{user.phone}</p>
            <p className="text-sm text-neutral-400">Joined: {user.createdAt?.toDate().toLocaleDateString("en-IN") ?? "-"}</p>
          </div>
          <button onClick={toggle} className="rounded-xl border border-white/10 px-5 py-2">
            {user.blocked ? "Unblock" : "Block"}
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`rounded-xl px-4 py-2 text-sm ${tab === t.key ? "bg-[#f5c542] text-black" : "bg-white/5"}`}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0f0f0f]">
        <table className="w-full whitespace-nowrap text-left text-sm">
          <thead className="text-neutral-400">
            <tr>{["Date", "Amount", "Status"].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-white/10">
                <td className="px-4 py-3">{r.createdAt?.toDate().toLocaleString("en-IN") ?? "-"}</td>
                <td className="px-4 py-3">{r.amount}</td>
                <td className="px-4 py-3">{r.status ?? "-"}</td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={3} className="px-4 py-6 text-center text-neutral-400">No records</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}