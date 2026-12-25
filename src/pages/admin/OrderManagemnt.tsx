import { useEffect, useState } from "react";
import { reviewOrder, watchOrders, type Order, type OrderType } from "../../service/orderService";

export default function OrderManagement() {
  const [type, setType] = useState<OrderType>("deposits");
  const [orders, setOrders] = useState<Order[]>([]);
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    setOrders([]);
    return watchOrders(type, setOrders, (e) => setMessage(e.message));
  }, [type]);

  const review = async (o: Order, status: "success" | "failed") => {
    const action = status === "success" ? "Approve" : "Reject";
    const check = type === "deposits" ? "Did you verify this TxID and amount on the blockchain?" : `Have you handled ₹${o.inr?.toFixed(2)} for ${o.payout}?`;
    if (!window.confirm(`${action} ${o.amount} USDT?\n${status === "success" ? check : ""}`)) return;
    setBusy(o.id);
    setMessage("");
    try {
      await reviewOrder(type, o.id, status);
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Order Management</h1>
      <div className="flex gap-2">
        {(["deposits", "exchanges"] as const).map((t) => (
          <button key={t} onClick={() => setType(t)}
            className={`rounded-xl px-4 py-2 text-sm capitalize ${type === t ? "bg-[#f5c542] text-black" : "bg-white/5"}`}>{t}</button>
        ))}
      </div>
      {message && <p role="status" className="text-sm text-[#ffd966]">{message}</p>}
      {!orders.length && <p className="text-neutral-400">No orders.</p>}
      {orders.map((o) => (
        <div key={o.id} className="space-y-1 rounded-2xl border border-white/10 bg-[#0f0f0f] p-4 text-sm">
          <p className="text-lg font-semibold">{o.amount} USDT <span className="text-sm capitalize text-neutral-400">{o.status}</span></p>
          <p>{o.phone} · {o.createdAt?.toDate().toLocaleString("en-IN")}</p>
          {type === "deposits"
            ? <p className="break-all text-neutral-400">TxID: {o.id}</p>
            : <p className="break-all text-neutral-400">Pay ₹{o.inr?.toFixed(2)} (rate {o.rate}) to {o.payout}</p>}
          {o.status === "pending" && (
            <div className="flex gap-2 pt-2">
              <button disabled={!!busy} onClick={() => review(o, "success")} className="rounded-xl bg-green-600 px-4 py-2">Approve</button>
              <button disabled={!!busy} onClick={() => review(o, "failed")} className="rounded-xl bg-red-600 px-4 py-2">Reject</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}