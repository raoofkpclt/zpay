import { useEffect, useState, type FormEvent } from "react";
import { getAuth } from "firebase/auth";
import { createDeposit, createExchange, watchBalance, watchOrders, type Order } from "../../service/orderService";
import { getPaymentDetails, type PaymentDetails } from "../../service/qrService";

const input = "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white";
const button = "w-full rounded-xl bg-[#f5c542] py-3 font-semibold text-black disabled:opacity-50";

export default function Wallet() {
  const user = getAuth().currentUser!;
  const [balance, setBalance] = useState(0);
  const [pay, setPay] = useState<PaymentDetails | null>(null);
  const [deposits, setDeposits] = useState<Order[]>([]);
  const [exchanges, setExchanges] = useState<Order[]>([]);
  const [dep, setDep] = useState({ amount: "", txId: "" });
  const [ex, setEx] = useState({ amount: "", payout: "" });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fail = (e: Error) => setMessage(e.message);
    getPaymentDetails().then(setPay).catch(fail);
    const stops = [
      watchBalance(user.uid, setBalance),
      watchOrders("deposits", setDeposits, fail, user.uid),
      watchOrders("exchanges", setExchanges, fail, user.uid),
    ];
    return () => stops.forEach((stop) => stop());
  }, [user.uid]);

  const run = async (e: FormEvent, task: () => Promise<void>) => {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      await task();
      setMessage("Submitted. Status: pending.");
    } catch (err) {
      setMessage((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const phone = user.phoneNumber ?? "";

  return (
    <div className="mx-auto max-w-md space-y-6 p-4 text-neutral-100">
      <h1 className="text-2xl font-semibold">Balance: {balance} USDT</h1>
      {message && <p role="status" className="text-sm text-[#ffd966]">{message}</p>}

      <form className="space-y-3" onSubmit={(e) => run(e, async () => {
        const txId = dep.txId.trim();
        if (!/^[0-9a-fA-F]{64}$/.test(txId)) throw new Error("Enter the 64-character TxID.");
        await createDeposit(user.uid, phone, Number(dep.amount), txId);
        setDep({ amount: "", txId: "" });
      })}>
        <h2 className="font-semibold">Deposit</h2>
        {pay && (
          <>
            <img src={pay.image} alt="Deposit QR code" className="w-full rounded-2xl bg-white p-3" />
            <p className="text-sm">{pay.network}</p>
            <p className="break-all text-sm">{pay.address}</p>
            <button type="button" className="text-[#f5c542]" onClick={() => navigator.clipboard.writeText(pay.address)}>Copy wallet address</button>
          </>
        )}
        <input required type="number" step="any" min="0.01" placeholder="Amount sent (USDT)" value={dep.amount} onChange={(e) => setDep({ ...dep, amount: e.target.value })} className={input} />
        <input required placeholder="Transaction ID (TxID)" value={dep.txId} onChange={(e) => setDep({ ...dep, txId: e.target.value })} className={input} />
        <button disabled={busy || !pay} className={button}>Submit deposit</button>
      </form>

      <form className="space-y-3" onSubmit={(e) => run(e, async () => {
        await createExchange(user.uid, phone, Number(ex.amount), ex.payout.trim());
        setEx({ amount: "", payout: "" });
      })}>
        <h2 className="font-semibold">Exchange to INR</h2>
        <input required type="number" step="any" min="0.01" placeholder="USDT amount" value={ex.amount} onChange={(e) => setEx({ ...ex, amount: e.target.value })} className={input} />
        <input required placeholder="UPI ID or bank details" value={ex.payout} onChange={(e) => setEx({ ...ex, payout: e.target.value })} className={input} />
        <button disabled={busy} className={button}>Request exchange</button>
      </form>

      {([["Deposits", deposits], ["Exchanges", exchanges]] as const).map(([title, list]) => (
        <section key={title}>
          <h2 className="mb-2 font-semibold">{title}</h2>
          {list.map((o) => (
            <div key={o.id} className="flex justify-between border-b border-white/10 py-2 text-sm">
              <span>{o.amount} USDT{o.inr ? ` = ₹${o.inr.toFixed(2)}` : ""}</span>
              <span className={`capitalize ${o.status === "success" ? "text-green-400" : o.status === "failed" ? "text-red-400" : "text-yellow-300"}`}>{o.status}</span>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}