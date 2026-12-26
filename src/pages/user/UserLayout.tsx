import { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { collection, doc, onSnapshot, query, where } from "firebase/firestore";
import { auth, db } from "../../config/firebase";
import type { Row } from "./Shared";


import { House, ClipboardList, Settings } from "lucide-react";
import Logo from "../../components/Logo";


const links = [
  { to: "/", label: "Home", Icon: House },
  
  { to: "/orders", label: "Orders", Icon: ClipboardList },
  { to: "/settings", label: "Settings", Icon: Settings },
];
export default function UserLayout() {
  const uid = auth.currentUser!.uid;
  const [balance, setBalance] = useState(0);
  const [rate, setRate] = useState(0);
  const [address, setAddress] = useState("");
  const [deposits, setDeposits] = useState<Row[]>([]);
  const [exchanges, setExchanges] = useState<Row[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fail = (e: Error) => setError(e.message);
    const mine = (name: string, set: (r: Row[]) => void) =>
      onSnapshot(query(collection(db, name), where("userId", "==", uid)), (s) =>
        set(s.docs.map((d) => ({ ...d.data({ serverTimestamps: "estimate" }), id: d.id }))), fail);
    const stops = [
      onSnapshot(doc(db, "users", uid), (s) => setBalance(Number(s.data()?.balance ?? 0)), fail),
      onSnapshot(doc(db, "settings", "rates"), (s) => setRate(Number(s.data()?.usdtRate ?? 0)), fail),
      onSnapshot(doc(db, "settings", "wallet"), (s) => setAddress(s.data()?.address ?? ""), fail),
      mine("deposits", setDeposits),
      mine("exchanges", setExchanges),
    ];
    return () => stops.forEach((stop) => stop());
  }, [uid]);

  return (
  <div className="min-h-dvh bg-[#07080a] text-white">
    {/* Mobile: top bar with centred logo */}
    <header className="sticky top-0 z-10 flex justify-center border-b border-white/10 bg-[#0c0e12] py-3 md:hidden">
      <Logo className="w-24" />
    </header>

    {/* Mobile: bottom bar. Web: top bar */}
    <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-white/10 bg-[#0c0e12] pb-[env(safe-area-inset-bottom)] md:sticky md:top-0 md:border-b md:border-t-0 md:pb-0">
      <div className="mx-auto flex max-w-4xl items-center md:gap-2 md:px-6">
        <div className="mr-auto hidden md:block">
          <Logo className="!mx-0 w-24" />
        </div>
        {links.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to} end className={({ isActive }) =>
            `flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] md:flex-none md:flex-row md:gap-2 md:px-3 md:py-4 md:text-sm ${
              isActive ? "font-semibold text-[#f5c542]" : "text-neutral-400"
            }`}>
            <Icon className="h-5 w-5 md:h-4 md:w-4" aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </div>
    </nav>

    <main className="mx-auto max-w-4xl space-y-4 px-4 pb-28 pt-5 md:px-6 md:pb-10">
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      <Outlet context={{ balance, rate, address, deposits, exchanges }} />
    </main>
  </div>
);
}