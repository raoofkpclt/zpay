import { useEffect, useState, type FormEvent } from "react";
import { getAppSettings, saveAppSettings } from "../../service/authService";

const input = "mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white";

export default function AppSettings() {
  const [defaultCode, setCode] = useState("");
  const [apkUrl, setApk] = useState("");
  const [message, setMessage] = useState("");
  useEffect(() => { getAppSettings().then((s) => { setCode(s.defaultCode); setApk(s.apkUrl); }).catch((e) => setMessage(e.message)); }, []);
  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^[A-Z0-9]{4,32}$/.test(defaultCode)) return setMessage("Code: 4 to 32 letters or numbers.");
    try { await saveAppSettings({ defaultCode, apkUrl: apkUrl.trim() }); setMessage("Saved."); }
    catch (err) { setMessage((err as Error).message); }
  };
  return (
    <form onSubmit={save} className="max-w-md space-y-4">
      <h1 className="text-2xl font-semibold">App settings</h1>
      <label className="block text-sm text-neutral-400">Default invitation code
        <input value={defaultCode} onChange={(e) => setCode(e.target.value.toUpperCase())} className={input} /></label>
      <label className="block text-sm text-neutral-400">Android APK link (https)
        <input value={apkUrl} onChange={(e) => setApk(e.target.value)} className={input} /></label>
      {message && <p role="status" className="text-sm text-[#ffd966]">{message}</p>}
      <button className="w-full rounded-xl bg-[#f5c542] py-3 font-semibold text-black">Save</button>
    </form>
  );
}
