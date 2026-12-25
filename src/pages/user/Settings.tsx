import { auth } from "../../config/firebase";
import { logout } from "../../service/authService";
import { card } from "./Shared";

export default function Settings() {
  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-2xl font-semibold">Settings</h1>
      <div className={card}>
        <p className="text-sm text-neutral-400">Registered mobile</p>
        <p className="text-xl font-semibold">{auth.currentUser?.phoneNumber}</p>
      </div>
      <button onClick={logout} className="w-full rounded-xl bg-red-500/10 py-3 font-semibold text-red-400">Logout</button>
    </div>
  );
}