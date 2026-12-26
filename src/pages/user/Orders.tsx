
import { useState } from "react";
import { card, money, useWallet } from "./Shared";

const TYPES = ["All", "Deposit", "Exchange"];

const chip = (active: boolean) =>
  `shrink-0 rounded-full px-4 py-2 text-sm capitalize ${
    active
      ? "bg-[#f5c542] font-semibold text-black"
      : "bg-white/5 text-neutral-300"
  }`;

export default function Orders() {
  const { deposits, exchanges } = useWallet();
  const [type, setType] = useState("All");

  const all = [
    ...deposits.map((o) => ({ ...o, type: "Deposit" })),
    ...exchanges.map((o) => ({ ...o, type: "Exchange" })),
  ].sort(
    (a: any, b: any) =>
      (b.createdAt?.toMillis() ?? 0) -
      (a.createdAt?.toMillis() ?? 0)
  );

  // Filter by order type
  const shown = all.filter(
    (o: any) => type === "All" || o.type === type
  );

  return (
    <>
      <h1 className="text-xl text-2xl font-semibold">History</h1>

      <div className="flex gap-2 overflow-x-auto">
        {TYPES.map((t) => (
          <button
            key={t}
            onClick={() => setType(t)}
            aria-pressed={type === t}
            className={chip(type === t)}
          >
            {t}
          </button>
        ))}
      </div>

      {!shown.length && (
        <p className="text-neutral-400">No orders found.</p>
      )}

      {shown.map((o: any) => (
        <article key={o.type + o.id} className={`${card} text-sm`}>
          <div className="flex justify-between gap-3">
            <p className="text-lg font-semibold">
              {o.type} · {money(o.amount)} USDT
            </p>

            <span
              className={`capitalize ${
                o.status === "success"
                  ? "text-green-400"
                  : o.status === "failed"
                  ? "text-red-400"
                  : "text-[#ffd966]"
              }`}
            >
              {o.status}
            </span>
          </div>

          <p className="text-neutral-400">
            {o.createdAt?.toDate().toLocaleString("en-IN")}
          </p>

          <p className="mt-1 break-all text-neutral-400">
            {o.type === "Deposit"
              ? `Order ID: ${o.id}`
              : `₹${money(o.inr ?? 0)} at ₹${o.rate} to ${o.payout}`}
          </p>
        </article>
      ))}
    </>
  );
}
