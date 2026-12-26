// // import { useState } from "react";
// // import { useNavigate } from "react-router-dom";
// // import { createDeposit, getWallet } from "../../service/depositService";
// // import { card, field, gold, money, useWallet } from "./Shared";

// // export default function Home() {
// //   const { balance, rate } = useWallet();
// //   const navigate = useNavigate();
// //   const [amount, setAmount] = useState("");
// //   const [busy, setBusy] = useState(false);
// //   const [message, setMessage] = useState("");
// //   const value = Number(amount);

// //   const deposit = async () => {
// //     setBusy(true);
// //     setMessage("");
// //     try {
// //       const wallet = await getWallet();
// //       if (!wallet.address) throw new Error("Deposit address not available.");
// //       await createDeposit(value, wallet.address, wallet.network);
// //       navigate("/deposit", { state: { amount: value } });
// //     } catch (e) {
// //       setMessage((e as Error).message);
// //       setBusy(false);
// //     }
// //   };

// //   const exchange = () => {
// //     if (value > balance) return setMessage("Not enough USDT balance.");
// //     navigate("/exchange", { state: { amount: value } });
// //   };

// //   return (
// //     <div className="mx-auto max-w-lg space-y-4">
// //       <h1 className="text-2xl font-semibold">Home</h1>
// //       <section className={`${card} space-y-4`}>
// //         <div>
// //           <p className="text-sm text-neutral-400">Account balance</p>
// //           <p className="mt-2 break-all text-4xl font-bold tabular-nums">{money(balance)} <span className="text-base text-neutral-400">USDT</span></p>
// //           <p className="mt-1 text-lg tabular-nums">≈ ₹{money(balance * rate)}</p>
// //         </div>
// //         <p className="border-t border-white/10 pt-3 text-sm text-neutral-400">
// //           1 USDT = <b className="text-[#ffd966]">{rate ? `₹${money(rate)}` : "not set"}</b>
// //         </p>

// //         <input type="number" inputMode="decimal" step="any" min="0" aria-label="USDT amount" placeholder="Enter USDT amount"
// //           value={amount} onChange={(e) => { setAmount(e.target.value); setMessage(""); }} className={field} />
// //         {value > 0 && <p className="text-lg">= <b className="text-[#ffd966]">₹{money(value * rate)}</b></p>}
// //         {message && <p role="alert" className="text-sm text-[#ffd966]">{message}</p>}

// //         <div className="grid grid-cols-2 gap-3">
// //           <button type="button" onClick={deposit} disabled={busy || !(value > 0)} className={gold}>
// //             {busy ? "Saving…" : "Deposit"}
// //           </button>
// //           <button type="button" onClick={exchange} disabled={busy || !(value > 0) || !rate}
// //             className="rounded-xl bg-white/10 py-3 font-semibold disabled:opacity-40">
// //             Exchange
// //           </button>
// //         </div>
// //       </section>
// //     </div>
// //   );
// // }

// import { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { createDeposit, getWallet } from "../../service/depositService";
// import { card, field, gold, money, useWallet } from "./Shared";

// export default function Home() {
//   const { balance, rate } = useWallet();
//   const navigate = useNavigate();
//   const [usdt, setUsdt] = useState("");
//   const [inr, setInr] = useState("");
//   const [busy, setBusy] = useState(false);
//   const [message, setMessage] = useState("");

//   const depositValue = Number(usdt);
//   // USDT needed for the INR amount (6 decimals, like USDT itself)
//   const needed = rate ? Math.round((Number(inr) / rate) * 1e6) / 1e6 : 0;

//   const deposit = async () => {
//     setBusy(true);
//     setMessage("");
//     try {
//       const wallet = await getWallet();
//       if (!wallet.address) throw new Error("Deposit address not available.");
//       await createDeposit(depositValue, wallet.address, wallet.network);
//       navigate("/deposit", { state: { amount: depositValue } });
//     } catch (e) {
//       setMessage((e as Error).message);
//       setBusy(false);
//     }
//   };

//   const exchange = () => {
//     if (needed > balance) return setMessage("Not enough USDT balance.");
//     navigate("/exchange", { state: { amount: needed } });
//   };

//   return (
//     <div className="mx-auto max-w-lg space-y-4">
//       <h1 className="text-2xl font-semibold">Home</h1>

//       <section className={card}>
//         <p className="text-sm text-neutral-400">Account balance</p>
//         <p className="mt-2 break-all text-4xl font-bold tabular-nums">{money(balance)} <span className="text-base text-neutral-400">USDT</span></p>
//         <p className="mt-1 text-lg tabular-nums">≈ ₹{money(balance * rate)}</p>
//         <p className="mt-3 text-sm text-neutral-400">1 USDT = <b className="text-[#ffd966]">{rate ? `₹${money(rate)}` : "not set"}</b></p>
//       </section>

//       {message && <p role="alert" className="text-sm text-[#ffd966]">{message}</p>}

//       <section className={`${card} space-y-3`}>
//         <h2 className="font-semibold">Deposit USDT</h2>
//         <input type="number" inputMode="decimal" step="any" min="0" aria-label="Deposit amount in USDT" placeholder="Amount in USDT"
//           value={usdt} onChange={(e) => { setUsdt(e.target.value); setMessage(""); }} className={field} />
//         <button type="button" onClick={deposit} disabled={busy || !(depositValue > 0)} className={gold}>
//           {busy ? "Saving…" : "Deposit"}
//         </button>
//       </section>

//       <section className={`${card} space-y-3`}>
//         <h2 className="font-semibold">Exchange to INR</h2>
//         <input type="number" inputMode="decimal" step="any" min="0" aria-label="Exchange amount in INR" placeholder="Amount in INR ₹"
//           value={inr} onChange={(e) => { setInr(e.target.value); setMessage(""); }} className={field} />
//         {needed > 0 && <p className="text-sm text-neutral-400">You pay {needed} USDT</p>}
//         <button type="button" onClick={exchange} disabled={busy || !(needed > 0)}
//           className="w-full rounded-xl bg-white/10 py-3 font-semibold disabled:opacity-40">
//           Exchange
//         </button>
//       </section>
//     </div>
//   );
// }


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
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-2xl font-semibold">Home</h1>
      <section className={`${card} space-y-4`}>
        <div>
          <p className="text-sm text-neutral-400">Account balance</p>
          <p className="mt-2 break-all text-4xl font-bold tabular-nums">{money(balance)} <span className="text-base text-neutral-400">USDT</span></p>
          <p className="mt-1 text-lg tabular-nums">≈ ₹{money(inrBalance)}</p>
        </div>
        <p className="border-t border-white/10 pt-3 text-sm text-neutral-400">
          1 USDT = <b className="text-[#ffd966]">{rate ? `₹${money(rate)}` : "not set"}</b>
        </p>

        <input type="number" inputMode="decimal" step="any" min="0" aria-label="Amount" placeholder="Enter amount"
          value={amount} onChange={(e) => { setAmount(e.target.value); setMessage(""); }} className={field} />
        <p role="status" className="text-sm text-[#ffd966]">{line}</p>

        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={deposit} disabled={busy || !(value > 0)} className={gold}>
            {busy ? "Saving…" : "Deposit USDT"}
          </button>
          <button type="button" onClick={() => navigate("/exchange", { state: { inr: value } })}
            disabled={busy || !canExchange}
            className="rounded-xl bg-white/10 py-3 font-semibold disabled:opacity-40">
            Exchange INR
          </button>
        </div>
      </section>
    </div>
  );
}