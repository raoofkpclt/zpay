import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { auth } from "../../config/firebase";
import { logout } from "../../service/authService";
import * as api from "../../service/settingsService";
import { Banks, Password, Team } from "./Settingspages";
import ForgotPassword from "./ForgotPassword";
import { card } from "./Shared";

const pages = {  bank: "Bank Account Manager", password: "Transaction Password", team: "Team" };
const row = "flex w-full items-center justify-between gap-3 rounded-full border border-white/10 bg-[#111318] px-5 py-4 text-left";

export default function Settings() {
  const [params, setParams] = useSearchParams();
  const [profile, setProfile] = useState<{ balance?: number; hasPin?: boolean }>({});
  const [support, setSupport] = useState("");
  const [copied, setCopied] = useState("");
  const page = params.get("page") as keyof typeof pages | null;

  useEffect(() => {
    api.getSupportUrl().then(setSupport).catch(() => {});
    api.ensureReferral().catch(() => {});
    return api.watchProfile(setProfile);
  }, []);

  const copy = (label: string, text: string) => navigator.clipboard.writeText(text).then(() => setCopied(label));

  return (
    <div className="mx-auto max-w-lg space-y-3">
      {page && pages[page] ? (
        <>
          <button onClick={() => setParams({})} className="text-sm text-[#f5c542]">← Settings</button>
          <h1 className="text-2xl font-semibold">{pages[page]}</h1>
          {page === "bank" && <Banks />}
          {page === "password" && (
            <>
              <Password hasPin={!!profile.hasPin} />
              {profile.hasPin && <ForgotPassword />}
            </>
          )}
          {/* {page === "withdraw" && <Withdraw balance={Number(profile.balance ?? 0)} hasPin={!!profile.hasPin} />} */}
          {page === "team" && <Team />}
        </>
      ) : (
        <>
          <h1 className="text-center text-2xl font-semibold">Settings</h1>
          <div className={`${card} flex items-center justify-between gap-3`}>
            <div>
              <p className="text-2xl font-bold">{auth.currentUser?.phoneNumber?.slice(3)}</p>
              <p className="text-sm text-neutral-400">ID: {api.myCode()}</p>
            </div>
            {support.startsWith("https://") && (
              <a href={support} target="_blank" rel="noreferrer" className="rounded-full bg-[#f5c542]/15 px-4 py-3 text-sm text-[#f5c542]">Support</a>
            )}
          </div>
          <h2 className="pt-3 text-sm font-semibold tracking-widest text-neutral-400">ACCOUNT</h2>
          {Object.entries(pages).map(([key, label]) => (
            <button key={key} onClick={() => setParams({ page: key })} className={row}>{label}<span aria-hidden="true">›</span></button>
          ))}
          <h2 className="pt-3 text-sm font-semibold tracking-widest text-neutral-400">MORE</h2>
          {[["Your Invite Code", api.myCode()], ["Invite Link", api.inviteLink()]].map(([label, text]) => (
            <button key={label} onClick={() => copy(label, text)} className={row}>
              <span className="shrink-0">{label}</span>
              <span className="truncate text-sm text-neutral-400">{copied === label ? "Copied" : `${text} ⧉`}</span>
            </button>
          ))}
          <button onClick={logout} className="!mt-8 w-full rounded-2xl bg-red-500/10 py-4 font-semibold text-red-400">Logout</button>
          <p className="text-center text-xs text-neutral-500">Version 1.0.0</p>
        </>
      )}
    </div>
  );
}