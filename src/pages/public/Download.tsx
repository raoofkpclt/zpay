import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAppSettings } from "../../service/authService";

const card = "rounded-2xl border border-white/10 bg-[#111318] p-5";

export default function Download() {
  const [apk, setApk] = useState("");
  useEffect(() => {
    sessionStorage.removeItem("showDownload");
    getAppSettings().then((s) => setApk(s.apkUrl)).catch(() => {});
  }, []);
  return (
    <main className="min-h-dvh bg-[#07080a] px-4 py-10 text-white">
      <div className="mx-auto max-w-sm space-y-4 text-center">
        <h1 className="text-2xl font-bold">Get the ZPay app</h1>
        <section className={card}>
          <h2 className="mb-3 font-semibold">Android</h2>
          {apk.startsWith("https://")
            ? <a href={apk} className="block rounded-xl bg-[#f5c542] py-3 font-semibold text-black">Download for Android</a>
            : <p className="text-sm text-neutral-400">Coming soon</p>}
        </section>
        <section className={`${card} text-left`}>
          <h2 className="mb-2 font-semibold">iPhone: add a shortcut</h2>
          <ol className="list-decimal space-y-1 pl-5 text-sm text-neutral-300">
            <li>Open this site in Safari.</li>
            <li>Tap the Share button.</li>
            <li>Choose Add to Home Screen, then Add.</li>
          </ol>
        </section>
        <Link to="/" className="block text-sm text-[#f5c542]">Continue in browser</Link>
      </div>
    </main>
  );
}
