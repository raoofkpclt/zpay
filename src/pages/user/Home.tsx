import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createDeposit, getWallet } from "../../service/depositService";
import { card, field, gold, money, useWallet } from "./Shared";

export default function Home() {
  const { balance, rate } = useWallet();
  const navigate = useNavigate();
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const value = Number(amount);

  const deposit = async () => {
    setBusy(true);
    setMessage("");
    try {
      const wallet = await getWallet();
      if (!wallet.address) throw new Error("Deposit address not available.");
      await createDeposit(value, wallet.address, wallet.network); // saved as pending
      navigate("/deposit", { state: { amount: value } });
    } catch (e) {
      setMessage((e as Error).message);
      setBusy(false);
    }
  };

  const exchange = () => {
    if (value > balance) return setMessage("Not enough USDT balance.");
    navigate("/exchange", { state: { amount: value } });
  };

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-2xl font-semibold">Home</h1>
      <section className={`${card} space-y-4`}>
        <div>
          <p className="text-sm text-neutral-400">Account balance</p>
          <p className="mt-2 break-all text-4xl font-bold tabular-nums">{money(balance)} <span className="text-base text-neutral-400">USDT</span></p>
          <p className="mt-1 text-lg tabular-nums">≈ ₹{money(balance * rate)}</p>
        </div>
        <p className="border-t border-white/10 pt-3 text-sm text-neutral-400">
          1 USDT = <b className="text-[#ffd966]">{rate ? `₹${money(rate)}` : "not set"}</b>
        </p>
        <input type="number" inputMode="decimal" step="0.01" min="0.01" aria-label="USDT amount" placeholder="Enter USDT amount"
          value={amount} onChange={(e) => { setAmount(e.target.value); setMessage(""); }} className={field} />
        {value > 0 && <p className="text-sm text-neutral-400">≈ ₹{money(value * rate)}</p>}
        {message && <p role="alert" className="text-sm text-[#ffd966]">{message}</p>}
        <div className="grid grid-cols-2 gap-3">
  <button type="button" onClick={deposit} disabled={busy || !(value > 0)} className={gold}>
    {busy ? "Saving…" : "Deposit"}
  </button>
  <button type="button" onClick={exchange} disabled={busy || !(value > 0)}
    className="rounded-xl bg-white/10 py-3 font-semibold disabled:opacity-40">
    Exchange
  </button>
</div>
      </section>
    </div>
  );
}