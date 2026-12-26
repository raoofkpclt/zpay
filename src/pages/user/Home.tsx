import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createDeposit, getWallet } from "../../service/depositService";
import AdBanner from "./AdBanner";
import MarketInfo from "./MarketInfo";
import { card, field, gold, money, useWallet } from "./Shared";

export default function Home() {
  const { balance, rate } = useWallet();
  const navigate = useNavigate();
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const value = Number(amount); // USDT for Deposit, INR for Exchange
  const inrBalance = Math.floor(balance * rate * 100) / 100;
  const canExchange = value > 0 && rate > 0 && value <= inrBalance;

  // One line under the input
  const line = message
    || (!(value > 0) ? "Enter an amount."
      : `Deposit ${value} USDT · ${canExchange ? `Exchange ₹${value}` : `Exchange: only ₹${money(inrBalance)} available`}`);

  const deposit = async () => {
    setBusy(true);
    setMessage("");
    try {
      const wallet = await getWallet();
      if (!wallet.address) throw new Error("Deposit address not available.");
      await createDeposit(value, wallet.address, wallet.network);
      navigate("/deposit", { state: { amount: value } });
    } catch (e) {
      setMessage((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <div className="w-full min-w-0 space-y-4">
    {/* <div className="mx-auto w-full min-w-0 max-w-lg space-y-3 sm:space-y-4"> */}
      <h1 className="text-xl font-semibold sm:text-2xl">Home</h1>
      <section className={`${card} space-y-4`}>
        <div>
          <p className="text-sm text-neutral-400">Account balance</p>
          <p className="mt-2 break-all text-3xl font-bold sm:text-4xl tabular-nums">{money(balance)} <span className="text-base text-neutral-400">USDT</span></p>
          <p className="mt-1 text-lg tabular-nums">≈ ₹{money(inrBalance)}</p>
        </div>
        <p className="border-t border-white/10 pt-3 text-sm text-neutral-400">
          1 USDT = <b className="text-[#ffd966]">{rate ? `₹${money(rate)}` : "not set"}</b>
        </p>

        <input type="number" inputMode="decimal" step="any" min="0" aria-label="Amount" placeholder="Enter amount"
          value={amount} onChange={(e) => { setAmount(e.target.value); setMessage(""); }} enterKeyHint="done" className={`${field} w-full text-base`} />
        <p role="status" className="text-sm text-[#ffd966]">{line}</p>

        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={deposit} disabled={busy || !(value > 0)} className={`${gold} min-h-12 touch-manipulation px-2 text-sm active:scale-95 sm:text-base`}>
            {busy ? "Saving…" : "Deposit USDT"}
          </button>
          <button type="button" onClick={() => navigate("/exchange", { state: { inr: value } })}
            disabled={busy || !canExchange}
            className="min-h-12 touch-manipulation rounded-xl bg-white/10 px-2 text-sm font-semibold active:scale-95 disabled:opacity-40 sm:text-base">
            Exchange INR
          </button>
        </div>
      </section>

      <MarketInfo />
      <AdBanner />
    </div>
  );
}