import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { collection, doc, runTransaction, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../config/firebase";
import { card, field, gold, money, useWallet } from "./Shared";

export default function Exchange() {
  const { balance, rate } = useWallet();
  const navigate = useNavigate();
  const [amount, setAmount] = useState(String(useLocation().state?.amount ?? ""));
  const [payout, setPayout] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const value = Number(amount);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!(value > 0)) return setMessage("Enter an amount above 0.");
    setBusy(true);
    setMessage("");
    try {
      const user = auth.currentUser!;
      const order = doc(collection(db, "exchanges"));
      await runTransaction(db, async (t) => {
        const me = doc(db, "users", user.uid);
        const current = Number((await t.get(me)).data()?.balance ?? 0);
        const latest = Number((await t.get(doc(db, "settings", "rates"))).data()?.usdtRate);
        if (latest !== rate) throw new Error("The rate just changed. Check it and submit again.");
        if (value > current) throw new Error("Not enough USDT balance.");
        t.set(order, {
          userId: user.uid, phone: user.phoneNumber, amount: value, rate: latest, inr: value * latest,
          payout: payout.trim(), status: "pending", createdAt: serverTimestamp(),
        });
        t.update(me, { balance: current - value, lastExchangeId: order.id });
      });
      navigate("/orders");
    } catch (err) {
      setMessage((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className={`${card} mx-auto max-w-lg space-y-3`}>
      <h1 className="text-2xl font-semibold">Exchange</h1>
      <p className="text-sm text-neutral-400">Available: {money(balance)} USDT · 1 USDT = ₹{money(rate)}</p>
      <input type="number" inputMode="decimal" step="0.01" min="0.01" required aria-label="USDT amount" placeholder="USDT amount"
        value={amount} onChange={(e) => setAmount(e.target.value)} className={field} />
      <p className="text-lg">You get ≈ ₹{money((value || 0) * rate)}</p>
      <textarea required aria-label="Payout details" placeholder="UPI ID, or bank account name, number and IFSC"
        value={payout} onChange={(e) => setPayout(e.target.value)} className={field} />
      {message && <p role="alert" className="text-sm text-[#ffd966]">{message}</p>}
      {value > 0 && (
        <button disabled={busy || !rate} className={gold}>{busy ? "Submitting…" : "Exchange"}</button>
      )}
    </form>
  );
}