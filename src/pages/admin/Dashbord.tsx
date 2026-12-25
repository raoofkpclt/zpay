import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getUsers, type AppUser } from "../../service/userService";
import { watchOrders, type Order } from "../../service/orderService";

type Period = "day" | "week" | "month";
const PERIODS: Period[] = ["day", "week", "month"];
const BARS = { day: 14, week: 8, month: 6 };
const NOW_LABEL = { day: "Today", week: "This week", month: "This month" };

// Start of the day, week (Monday) or month, `back` periods ago.
function startOf(p: Period, back = 0, date = new Date()) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  if (p === "day") d.setDate(d.getDate() - back);
  if (p === "week") d.setDate(d.getDate() - ((d.getDay() + 6) % 7) - back * 7);
  if (p === "month") d.setMonth(d.getMonth() - back, 1);
  return d;
}

const num = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
const approved = (list: Order[]) => list.filter((o) => o.status === "success");
const usdt = (list: Order[]) => approved(list).reduce((t, o) => t + Number(o.amount), 0);
const inr = (list: Order[]) => approved(list).reduce((t, o) => t + Number(o.inr ?? 0), 0);
const since = (list: Order[], start: Date) => list.filter((o) => (o.createdAt?.toDate() ?? new Date(0)) >= start);

const panel = "rounded-2xl border border-[#f5c542]/20 bg-gradient-to-b from-[#17140b] to-[#0f0f0f] p-5";

export default function Dashboard() {
  const [users, setUsers] = useState<AppUser[] | null>(null);
  const [deposits, setDeposits] = useState<Order[] | null>(null);
  const [exchanges, setExchanges] = useState<Order[] | null>(null);
  const [period, setPeriod] = useState<Period>("day");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fail = (e: Error) => setMessage(`Could not load dashboard: ${e.message}`);
    getUsers().then(setUsers).catch(fail);
    const stopD = watchOrders("deposits", setDeposits, fail);
    const stopE = watchOrders("exchanges", setExchanges, fail);
    return () => { stopD(); stopE(); };
  }, []);

  if (!users || !deposits || !exchanges)
    return <p role="status" className="text-neutral-400">{message || "Loading…"}</p>;

  const pending = (list: Order[]) => list.filter((o) => o.status === "pending").length;
  const top = [
    { label: "Total users", value: num(users.length), note: `${users.filter((u) => u.blocked).length} blocked` },
    { label: "Total deposits", value: `${num(usdt(deposits))} USDT`, note: `${deposits.length} orders, ${pending(deposits)} pending` },
    { label: "Total exchanges", value: `${num(usdt(exchanges))} USDT`, note: `${exchanges.length} orders, ${pending(exchanges)} pending` },
    { label: "Total INR exchanged", value: `₹${num(inr(exchanges))}`, note: "Approved orders" },
  ];

  const bars = Array.from({ length: BARS[period] }, (_, i) => {
    const back = BARS[period] - 1 - i;
    const start = startOf(period, back);
    const end = back ? startOf(period, back - 1) : new Date(8640000000000000);
    const inBar = (list: Order[]) => since(list, start).filter((o) => o.createdAt!.toDate() < end);
    const label = start.toLocaleDateString("en-IN", period === "month" ? { month: "short" } : { day: "numeric", month: "short" });
    return { label, dep: usdt(inBar(deposits)), exc: usdt(inBar(exchanges)) };
  });
  const max = Math.max(1, ...bars.flatMap((b) => [b.dep, b.exc]));

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      {message && <p role="alert" className="text-sm text-[#ffd966]">{message}</p>}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {top.map((s) => (
          <div key={s.label} className={panel}>
            <p className="text-sm text-neutral-400">{s.label}</p>
            <p className="mt-2 text-2xl font-bold tabular-nums text-[#ffd966]">{s.value}</p>
            <p className="mt-1 text-xs text-neutral-500">{s.note}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        {([["Deposits", deposits], ["Exchanges", exchanges]] as const).map(([title, list]) => (
          <section key={title} className={panel}>
            <h2 className="mb-3 font-semibold">{title}</h2>
            <div className="grid grid-cols-3 gap-3">
              {PERIODS.map((p) => {
                const l = since(list, startOf(p));
                return (
                  <div key={p}>
                    <p className="text-xs text-neutral-400">{NOW_LABEL[p]}</p>
                    <p className="mt-1 text-lg font-bold tabular-nums">{num(usdt(l))}</p>
                    <p className="text-xs text-neutral-500">USDT, {l.length} orders</p>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <section className={panel}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold">Approved volume (USDT)</h2>
          <div className="flex gap-1">
            {PERIODS.map((p) => (
              <button key={p} onClick={() => setPeriod(p)} aria-pressed={period === p}
                className={`rounded-lg px-3 py-1 text-sm capitalize ${period === p ? "bg-[#f5c542] text-black" : "bg-white/5"}`}>{p}</button>
            ))}
          </div>
        </div>
        <div className="mt-3 flex gap-4 text-xs text-neutral-400">
          <span><i className="mr-1 inline-block h-2 w-2 bg-[#f5c542]" />Deposits</span>
          <span><i className="mr-1 inline-block h-2 w-2 bg-neutral-300" />Exchanges</span>
          <span className="ml-auto">Highest: {num(Math.max(...bars.flatMap((b) => [b.dep, b.exc])))}</span>
        </div>
        <div className="mt-3 overflow-x-auto">
          <div className="flex min-w-[560px] gap-2">
            {bars.map((b) => (
              <div key={b.label} className="flex-1 text-center" title={`${b.label}: deposits ${num(b.dep)}, exchanges ${num(b.exc)}`}>
                <div className="flex h-48 items-end justify-center gap-1 border-b border-white/10">
                  <div className="w-1/3 rounded-t bg-[#f5c542]" style={{ height: `${(b.dep / max) * 100}%` }} />
                  <div className="w-1/3 rounded-t bg-neutral-300" style={{ height: `${(b.exc / max) * 100}%` }} />
                </div>
                <p className="mt-2 text-[11px] text-neutral-400">{b.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <p className="text-sm">
        <Link to="/admin/reports" className="text-[#f5c542]">Open full report and CSV download</Link>
      </p>
    </div>
  );
}