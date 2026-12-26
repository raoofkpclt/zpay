import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getUsers, setBlocked, userCode, type AppUser } from "../../service/userService";

export default function UserManagement() {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("Loading…");

  useEffect(() => {
    getUsers()
      .then((u) => { setUsers(u); setMessage(""); })
      .catch((e) => setMessage(`Could not load users (${e.code ?? "unknown"}).`));
  }, []);

  const toggle = async (u: AppUser) => {
    if (!window.confirm(`${u.blocked ? "Unblock" : "Block"} ${u.phone || u.uid}?`)) return;
    try {
      await setBlocked(u.uid, !u.blocked);
      setUsers((list) => list.map((x) => (x.uid === u.uid ? { ...x, blocked: !u.blocked } : x)));
      setMessage("");
    } catch (e) {
      setMessage(`Could not update user (${(e as { code?: string }).code ?? "unknown"}).`);
    }
  };

  const shown = users.filter((u) =>
    `${u.phone ?? ""} ${userCode(u.uid)}`.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">User Management</h1>
      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search mobile or ID"
        className="w-full max-w-sm rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-[#f5c542]" />
      {message && <p role="status" className="text-sm text-[#ffd966]">{message}</p>}

      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0f0f0f]">
        <table className="w-full whitespace-nowrap text-left text-sm">
          <thead className="text-neutral-400">
            <tr>
              {["Mobile", "User ID", "Actions"].map((h) => (
                <th key={h} className="px-4 py-3 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((u) => (
              <tr key={u.uid} className="border-t border-white/10">
                <td className="px-4 py-3">{u.phone || "-"}</td>
                <td className="px-4 py-3 font-mono">{userCode(u.uid)}</td>
                <td className="space-x-4 px-4 py-3">
                  <Link to={`/admin/users/${u.uid}`} className="text-[#f5c542]">View</Link>
                  <button onClick={() => toggle(u)} className={u.blocked ? "text-green-300" : "text-red-300"}>
                    {u.blocked ? "Unblock" : "Block"}
                  </button>
                </td>
              </tr>
            ))}
            {!message && !shown.length && (
              <tr><td colSpan={3} className="px-4 py-6 text-center text-neutral-400">No users found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}