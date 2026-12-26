// import { useEffect, useState } from "react";
// import { Link, Navigate, useLocation } from "react-router-dom";
// import { QRCodeSVG } from "qrcode.react";
// import { getWallet } from "../../service/depositService";
// import { card } from "./Shared";

// const DURATION = 29 * 60; // seconds

// export default function Deposit() {
//   const amount: number | undefined = useLocation().state?.amount; // entered on Home
//   const [wallet, setWallet] = useState({ address: "", qrUrl: "", network: "" });
//   const [round, setRound] = useState(0); // changes each time the timer ends
//   const [left, setLeft] = useState(DURATION);
//   const [loading, setLoading] = useState(true);
//   const [message, setMessage] = useState("");

//   // Fetch the latest QR and address, then start the timer.
//   useEffect(() => {
//     let active = true;
//     let timer: number | undefined;
//     setLoading(true);
//     getWallet()
//       .then((w) => {
//         if (!active) return;
//         setWallet(w);
//         setMessage("");
//       })
//       .catch(() => {
//         if (!active) return;
//         setWallet({ address: "", qrUrl: "", network: "" });
//         setMessage("Could not load the deposit address. Reload the page.");
//       })
//       .finally(() => {
//         if (!active) return;
//         setLoading(false);
//         const end = Date.now() + DURATION * 1000; // stays accurate if the tab sleeps
//         setLeft(DURATION);
//         timer = window.setInterval(() => {
//           const seconds = Math.max(0, Math.round((end - Date.now()) / 1000));
//           setLeft(seconds);
//           if (seconds === 0) {
//             window.clearInterval(timer);
//             setRound((r) => r + 1);
//           }
//         }, 1000);
//       });
//     return () => {
//       active = false;
//       window.clearInterval(timer);
//     };
//   }, [round]);

//   const clock = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;

//   if (!amount) return <Navigate to="/" replace />;

//   return (
//     <div className="mx-auto max-w-lg space-y-4">
//       <h1 className="text-2xl font-semibold">Deposit</h1>
//       <section className={`${card} space-y-3`}>
//         <p className="text-center text-sm text-[#ffd966]">Network: USDT ({wallet.network || "-"})</p>
//         <p className="text-center">Send <b>{amount} USDT</b> · <span className="text-[#ffd966]">Pending</span></p>
//             {loading ? (
//               <p className="py-16 text-center text-neutral-400">Loading…</p>
//             ) : !wallet.address ? (
//               <p className="text-neutral-400">Deposit address not available.</p>
//             ) : (
//               <>
//                 <div className="mx-auto w-fit rounded-2xl bg-white p-3">
//                   {wallet.qrUrl
//                     ? <img src={wallet.qrUrl} alt="Deposit QR code" className="h-48 w-48 object-contain" />
//                     : <QRCodeSVG value={wallet.address} size={192} />}
//                 </div>
//                 <p className="text-center text-sm text-neutral-400">
//                   Expires in <b className="tabular-nums text-white">{clock}</b>
//                 </p>
//                 <p className="break-all rounded-xl bg-white/5 p-3 font-mono text-sm">{wallet.address}</p>
//                 <button type="button" className="text-sm text-[#f5c542]"
//                   onClick={() => navigator.clipboard.writeText(wallet.address).then(() => setMessage("Address copied."))}>
//                   Copy address
//                 </button>
//               </>
//             )}
//         {message && <p role="status" className="text-center text-sm text-[#ffd966]">{message}</p>}
//         <Link to="/orders" className="block text-center text-sm text-[#f5c542]">View orders</Link>
//       </section>
//       <section className={`${card} text-sm text-neutral-400`}>
//         <h2 className="mb-2 font-semibold text-white">Please read carefully</h2>
//         <ul className="list-disc space-y-1 pl-5">
//           <li>Send only USDT on the network shown above. Other coins or networks may be lost.</li>
//           <li>Check the current address before every deposit.</li>
//           <li>Your balance updates after the admin confirms the payment.</li>
//         </ul>
//       </section>
//     </div>
//   );
// }

import { useEffect, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { getWallet } from "../../service/depositService";
import { card } from "./Shared";

const DURATION = 29 * 60; // seconds

export default function Deposit() {
  const amount: number | undefined = useLocation().state?.amount; // entered on Home
  const [wallet, setWallet] = useState({ address: "", qrUrl: "", network: "" });
  const [round, setRound] = useState(0); // changes each time the timer ends
  const [left, setLeft] = useState(DURATION);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // Fetch the latest QR and address, then start the timer.
  useEffect(() => {
    let active = true;
    let timer: number | undefined;
    setLoading(true);
    getWallet()
      .then((w) => {
        if (!active) return;
        setWallet(w);
        setMessage("");
      })
      .catch(() => {
        if (!active) return;
        setWallet({ address: "", qrUrl: "", network: "" });
        setMessage("Could not load the deposit address. Reload the page.");
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
        const end = Date.now() + DURATION * 1000; // stays accurate if the tab sleeps
        setLeft(DURATION);
        timer = window.setInterval(() => {
          const seconds = Math.max(0, Math.round((end - Date.now()) / 1000));
          setLeft(seconds);
          if (seconds === 0) {
            window.clearInterval(timer);
            setRound((r) => r + 1);
          }
        }, 1000);
      });
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [round]);

  const clock = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`;

  if (!amount) return <Navigate to="/" replace />;

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-2xl font-semibold">Deposit</h1>
      <section className={`${card} space-y-3`}>
        <p className="text-center text-sm text-[#ffd966]">Network: USDT ({wallet.network || "-"})</p>
        <div className="text-center">
          <p className="text-sm text-neutral-400">Send exactly</p>
          <p className="text-3xl font-bold text-[#ffd966]">{amount} USDT</p>
          <p className="text-sm text-neutral-400">Status: Pending</p>
          <button type="button" className="text-sm text-[#f5c542]"
            onClick={() => navigator.clipboard.writeText(String(amount)).then(() => setMessage("Amount copied."))}>
            Copy amount
          </button>
        </div>
            {loading ? (
              <p className="py-16 text-center text-neutral-400">Loading…</p>
            ) : !wallet.address ? (
              <p className="text-neutral-400">Deposit address not available.</p>
            ) : (
              <>
                <div className="mx-auto w-fit rounded-2xl bg-white p-3">
                  <QRCodeSVG value={wallet.address} size={192} />
                </div>
                <p className="text-center text-sm text-neutral-400">
                  Expires in <b className="tabular-nums text-white">{clock}</b>
                </p>
                <p className="break-all rounded-xl bg-white/5 p-3 font-mono text-sm">{wallet.address}</p>
                <button type="button" className="text-sm text-[#f5c542]"
                  onClick={() => navigator.clipboard.writeText(wallet.address).then(() => setMessage("Address copied."))}>
                  Copy address
                </button>
              </>
            )}
        {message && <p role="status" className="text-center text-sm text-[#ffd966]">{message}</p>}
        <Link to="/orders" className="block text-center text-sm text-[#f5c542]">View orders</Link>
      </section>
      <section className={`${card} text-sm text-neutral-400`}>
        <h2 className="mb-2 font-semibold text-white">Please read carefully</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Send only USDT on the network shown above. Other coins or networks may be lost.</li>
          <li>Check the current address before every deposit.</li>
          <li>Your balance updates after the admin confirms the payment.</li>
        </ul>
      </section>
    </div>
  );
}