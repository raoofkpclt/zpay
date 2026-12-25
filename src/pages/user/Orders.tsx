import { card, money, useWallet } from "./Shared";

export default function Orders() {
  const { deposits, exchanges } = useWallet();
  const all = [
    ...deposits.map((o) => ({ ...o, type: "Deposit" })),
    ...exchanges.map((o) => ({ ...o, type: "Exchange" })),
  ].sort((a: any, b: any) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));

  return (
    <>
      <h1 className="text-2xl font-semibold">Order history</h1>
      {!all.length && <p className="text-neutral-400">No orders yet.</p>}
      {all.map((o: any) => (
        <article key={o.type + o.id} className={`${card} text-sm`}>
          <div className="flex justify-between gap-3">
            <p className="text-lg font-semibold">{o.type} · {money(o.amount)} USDT</p>
            <span className={`capitalize ${o.status === "success" ? "text-green-400" : o.status === "failed" ? "text-red-400" : "text-[#ffd966]"}`}>{o.status}</span>
          </div>
          <p className="text-neutral-400">{o.createdAt?.toDate().toLocaleString("en-IN")}</p>
          <p className="mt-1 break-all text-neutral-400">
            {o.type === "Deposit" ? `Order ID: ${o.id}` : `₹${money(o.inr ?? 0)} at ₹${o.rate} to ${o.payout}`}
          </p>
        </article>
      ))}
    </>
  );
}