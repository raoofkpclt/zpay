import { useEffect, useState } from "react";
import { getUsers, type AppUser } from "../../service/userService";
import { watchOrders, type Order } from "../../service/orderService";

type Cell = string | number;
type Tab = "users" | "deposits" | "exchanges";

const day = (d?: Date) => (d ? d.toLocaleDateString("en-CA") : ""); // YYYY-MM-DD, local time
const sum = (list: Order[], key: "amount" | "inr") => list.reduce((t, o) => t + Number(o[key] ?? 0), 0);
const num = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 2 });

function downloadCsv(name: string, rows: Cell[][]) {
  const esc = (v: Cell) => {
    let s = String(v);
    if (typeof v === "string" && /^[=+\-@]/.test(s)) s = `'${s}`; // stop spreadsheet formulas
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csv = "\uFEFF" + rows.map((r) => r.map(esc).join(",")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name}-${day(new Date())}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Reports() {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [deposits, setDeposits] = useState<Order[] | null>(null);
  const [exchanges, setExchanges] = useState<Order[] | null>(null);
  const [usersReady, setUsersReady] = useState(false);
  const [tab, setTab] = useState<Tab>("users");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fail = (e: Error) => setMessage(`Could not load report: ${e.message}`);
    getUsers().then((u) => { setUsers(u); setUsersReady(true); }).catch(fail);
    const stopD = watchOrders("deposits", setDeposits, fail);
    const stopE = watchOrders("exchanges", setExchanges, fail);
    return () => { stopD(); stopE(); };
  }, []);

  const inRange = (o: Order) => {
    const d = day(o.createdAt?.toDate());
    return (!from || d >= from) && (!to || d <= to);
  };
  const dep = (deposits ?? []).filter(inRange);
  const exc = (exchanges ?? []).filter(inRange);
  const by = (list: Order[], status: string) => list.filter((o) => o.status === status);
  const ready = usersReady && deposits !== null && exchanges !== null;

  const cards: [string, string][] = [
    ["Total users", num(users.length)],
    ["Blocked users", num(users.filter((u) => u.blocked).length)],
    ["Approved deposits", `${num(sum(by(dep, "success"), "amount"))} USDT`],
    ["Pending deposits", `${by(dep, "pending").length} (${num(sum(by(dep, "pending"), "amount"))} USDT)`],
    ["Approved exchanges", `${num(sum(by(exc, "success"), "amount"))} USDT`],
    ["INR paid out", `₹${num(sum(by(exc, "success"), "inr"))}`],
    ["Pending exchanges", `${by(exc, "pending").length} (₹${num(sum(by(exc, "pending"), "inr"))})`],
    ["Failed orders", num(by(dep, "failed").length + by(exc, "failed").length)],
  ];

  // Per-user totals cover approved orders in the selected dates.
  const table: Record<Tab, Cell[][]> = {
    users: [
      ["Mobile", "Name", "Status", "Orders", "Deposited USDT", "Exchanged USDT", "Paid INR"],
      ...users.map((u) => {
        const d = dep.filter((o) => o.phone === u.phone);
        const e = exc.filter((o) => o.phone === u.phone);
        return [u.phone || u.uid, u.name || "-", u.blocked ? "Blocked" : "Active", d.length + e.length,
          sum(by(d, "success"), "amount"), sum(by(e, "success"), "amount"), sum(by(e, "success"), "inr")];
      }),
    ],
    deposits: [
      ["Date", "Mobile", "USDT", "Status", "Order ID"],
      ...dep.map((o) => [o.createdAt?.toDate().toLocaleString("en-IN") ?? "-", o.phone ?? "-", o.amount, o.status, o.id]),
    ],
    exchanges: [
      ["Date", "Mobile", "USDT", "Rate", "INR", "Status", "Payout"],
      ...exc.map((o) => [o.createdAt?.toDate().toLocaleString("en-IN") ?? "-", o.phone ?? "-", o.amount,
        o.rate ?? "-", o.inr ?? 0, o.status, String(o.payout ?? "-")]),
    ],
  };
  const [head, ...rows] = table[tab];

  const input = "mt-1 block rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-white [color-scheme:dark]";

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Reports</h1>

      <div className="flex flex-wrap gap-3 text-sm text-neutral-400">
        <label>From<input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={input} /></label>
        <label>To<input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={input} /></label>
        <button onClick={() => { setFrom(""); setTo(""); }} className="self-end py-2 text-[#f5c542]">All time</button>
      </div>

      {message && <p role="alert" className="text-sm text-[#ffd966]">{message}</p>}
      {!ready && !message && <p role="status" className="text-neutral-400">Loading…</p>}

      {ready && (
        <>
          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {cards.map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-white/10 bg-[#0f0f0f] p-4">
                <dt className="text-sm text-neutral-400">{label}</dt>
                <dd className="mt-1 text-lg font-semibold">{value}</dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-wrap items-center gap-2">
            {(["users", "deposits", "exchanges"] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)}
                className={`rounded-xl px-4 py-2 text-sm capitalize ${tab === t ? "bg-[#f5c542] text-black" : "bg-white/5"}`}>{t}</button>
            ))}
            <button onClick={() => downloadCsv(tab, table[tab])} disabled={!rows.length}
              className="ml-auto rounded-xl border border-[#f5c542]/40 px-4 py-2 text-sm text-[#f5c542] disabled:opacity-50">
              Download CSV
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0f0f0f]">
            <table className="w-full whitespace-nowrap text-left text-sm">
              <thead className="text-neutral-400">
                <tr>{head.map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i} className="border-t border-white/10">
                    {r.map((c, j) => <td key={j} className="px-4 py-3">{c}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
            {!rows.length && <p className="p-4 text-neutral-400">No records for these dates.</p>}
          </div>
        </>
      )}
    </div>
  );
}