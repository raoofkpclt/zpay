import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { logout } from "../../service/authService";
import { useAuth } from "../../context/AuthContext";
import Logo from "../../components/Logo";

const menu = [
  { to: "/admin", label: "Dashboard" },
  { to: "/admin/rates", label: "Rate Management" },
  { to: "/admin/qr", label: "QR & Wallet" },
  { to: "/admin/users", label: "User Management" },
  { to: "/admin/orders", label: "Order Management" },
  { to: "/admin/reports", label: "Reports" },
  { to: "/admin/invite", label: "Invite Code" },
  { to: "/admin/app", label: "App Settings" },
];
export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { setProfile } = useAuth();

  const signOutAdmin = async () => {
    await logout();
    setProfile(null);
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="min-h-dvh bg-[#080808] text-neutral-100">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#0f0f0f] px-4 py-3 md:hidden">
        <button onClick={() => setOpen(true)} aria-label="Open menu" className="px-2 text-2xl">☰</button>
        <Logo className="!mx-0 w-24" />
        <span className="w-10" />
      </header>

      {open && <div onClick={() => setOpen(false)} className="fixed inset-0 z-20 bg-black/60 md:hidden" />}

      <aside className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-[#f5c542]/20 bg-[#0f0f0f] p-4 transition-transform md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <Logo className="w-36" />
        <p className="mb-6 mt-2 text-center text-xs tracking-[0.3em] text-[#f5c542]">ADMIN PANEL</p>
        <nav className="flex-1 space-y-1 overflow-y-auto">
          {menu.map((m) => (
            <NavLink key={m.to} to={m.to} end={m.to === "/admin"} onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block rounded-xl px-4 py-3 text-sm ${isActive ? "bg-[#f5c542] font-semibold text-black" : "text-neutral-300 hover:bg-white/5"}`}>
              {m.label}
            </NavLink>
          ))}
        </nav>
        <button onClick={signOutAdmin} className="rounded-xl border border-white/10 py-3 text-sm text-red-300 hover:bg-white/5">
          Log out
        </button>
      </aside>

      <main className="p-4 md:ml-64 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}