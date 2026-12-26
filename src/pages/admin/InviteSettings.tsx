import { useEffect, useState } from "react";
import { doc, setDoc } from "firebase/firestore";
import { db } from "../../config/firebase";
import { errorText, getAppSettings } from "../../service/authService";
import * as api from "../../service/settingsService";

export default function InviteSettings() {
  const [mine, setMine] = useState("");
  const [link, setLink] = useState("");
  const [publicCode, setPublicCode] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    api.ensureReferral()
      .then(() => { setMine(api.myCode()); setLink(api.inviteLink()); })
      .catch((e) => setMessage(errorText(e)));
    getAppSettings().then((s) => setPublicCode(s.defaultCode)).catch((e) => setMessage(errorText(e)));
  }, []);

  const makePublic = async () => {
    try {
      // merge keeps the other app settings
      await setDoc(doc(db, "settings", "app"), { defaultCode: mine }, { merge: true });
      setPublicCode(mine);
      setMessage("This code is now on the welcome page.");
    } catch (e) {
      setMessage(errorText(e));
    }
  };

  const copy = (text: string) =>
    navigator.clipboard.writeText(text).then(() => setMessage("Copied")).catch(() => setMessage("Could not copy."));

  return (
    <div className="max-w-md space-y-4">
      <h1 className="text-2xl font-semibold">Invite Code</h1>
      <div className="space-y-3 rounded-2xl border border-[#f5c542]/25 bg-[#0f0f0f] p-5">
        <p className="text-sm text-neutral-400">Your admin code</p>
        <p className="font-mono text-2xl font-bold tracking-widest text-[#ffd966]">{mine || "…"}</p>
        <p className="break-all text-xs text-neutral-400">{link}</p>
        <div className="grid grid-cols-2 gap-2">
          <button disabled={!mine} onClick={() => copy(mine)} className="rounded-xl border border-white/15 py-3 text-sm disabled:opacity-50">Copy code</button>
          <button disabled={!link} onClick={() => copy(link)} className="rounded-xl border border-white/15 py-3 text-sm disabled:opacity-50">Copy link</button>
        </div>
      </div>
      <p className="text-sm text-neutral-400">Welcome page code: <b className="font-mono text-white">{publicCode || "not set"}</b></p>
      <button disabled={!mine} onClick={makePublic} className="w-full rounded-xl bg-[#f5c542] py-3 text-sm font-semibold text-black disabled:opacity-50">
        Use my code on the welcome page
      </button>
      {message && <p role="status" className="text-sm text-[#ffd966]">{message}</p>}
    </div>
  );
}