import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { collection, doc, runTransaction, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../config/firebase";
import { card, field, gold, money, useWallet } from "./Shared";
import { Banks } from "./Settingspages";
import { watchBanks, type Bank } from "../../service/settingsService";

export default function Exchange() {
  const { balance, rate } = useWallet();
  const [amount, setAmount] = useState(String(useLocation().state?.inr ?? "")); // INR
  const [banks, setBanks] = useState<Bank[]>([]);
  const [bankId, setBankId] = useState("");
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);
  const inr = Number(amount);
  const inrBalance = Math.floor(balance * rate * 100) / 100;
  // USDT to take from the balance (6 decimals), never more than the user has
  const value = rate && inr <= inrBalance ? Math.min(Math.round((inr / rate) * 1e6) / 1e6, balance) : 0;
  const bank = banks.find((b) => b.id === bankId) ?? banks[0]; // first account by default
  useEffect(() => watchBanks(setBanks), []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!(inr > 0)) return setMessage("Enter an amount above 0.");
    if (inr > inrBalance) return setMessage(`Not enough balance. You have ₹${money(inrBalance)}.`);
    if (!bank) return setMessage("Add a bank account first.");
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
        if (value > current) throw new Error("Not enough balance.");
        t.set(order, {
          userId: user.uid, phone: user.phoneNumber, amount: value, rate: latest, inr: value * latest,
          payout: `${bank.holder}, A/C ${bank.account}, IFSC ${bank.ifsc}`, status: "pending", createdAt: serverTimestamp(),
        });
        t.update(me, { balance: current - value, lastExchangeId: order.id });
      });
      setDone(true);
    } catch (err) {
      const x = err as { code?: string; message: string };
      setMessage(x.code === "permission-denied" ? "Not allowed. Your account may be blocked." : x.message);
      setBusy(false);
    }
  };

  if (done)
    return (
      <div className={`${card} mx-auto max-w-lg space-y-3 text-center`}>
        <p className="text-2xl font-semibold text-green-400">✓ Exchange submitted</p>
        <p className="text-sm text-neutral-400">Status: pending until the admin sends your INR.</p>
        <Link to="/orders" className={gold}>View orders</Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-lg space-y-4">
    <form onSubmit={submit} className={`${card} space-y-3`}>
      <h1 className="text-2xl font-semibold">Exchange</h1>
      <p className="text-sm text-neutral-400">Available: ₹{money(inrBalance)} · 1 USDT = ₹{money(rate)}</p>
      <input type="number" inputMode="decimal" step="0.01" min="0.01" required aria-label="Amount in INR" placeholder="Amount in INR ₹"
        value={amount} onChange={(e) => setAmount(e.target.value)} className={field} />
      {inr > inrBalance
        ? <p className="text-sm text-red-400">Not enough balance. You have ₹{money(inrBalance)}.</p>
        : <p className="text-sm text-neutral-400">You pay {value} USDT</p>}
      <p className="pt-2 text-sm text-neutral-400">Receive money in</p>
      {!banks.length && <p className="text-sm">No bank account added yet.</p>}
      {banks.map((b) => (
        <label key={b.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 ${bank?.id === b.id ? "border-[#f5c542]" : "border-white/10"}`}>
          <input type="radio" name="bank" checked={bank?.id === b.id} onChange={() => setBankId(b.id)} className="accent-[#f5c542]" />
          <span>
            <span className="block font-semibold">{b.holder}</span>
            <span className="text-sm text-neutral-400">••••{b.account.slice(-4)} · {b.ifsc}</span>
          </span>
        </label>
      ))}
      <button type="button" onClick={() => setAdding((v) => !v)} className="text-sm text-[#f5c542]">
        {adding ? "Close" : "+ Add bank account"}
      </button>
      {message && <p role="alert" className="text-sm text-[#ffd966]">{message}</p>}
      <button disabled={busy || !rate || !bank || !(value > 0)} className={gold}>
        {busy ? "Submitting…" : "Exchange"}
      </button>
    </form>
    {adding && <Banks />}
    </div>
  );
}