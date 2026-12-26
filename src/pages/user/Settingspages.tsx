import { useEffect, useState, type FormEvent } from "react";
import type { DocumentData } from "firebase/firestore";
import * as api from "../../service/settingsService";
import { card, field, gold, money } from "./Shared";

function useSubmit() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const run = async (e: FormEvent, task: () => Promise<unknown>, done: string) => {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try { await task(); setMessage(done); }
    catch (err) {
      const x = err as { code?: string; message: string };
      setMessage(x.code === "permission-denied" ? "Not allowed. Check your transaction password." : x.message);
    } finally { setBusy(false); }
  };
  const note = message && <p role="status" className="text-sm text-[#ffd966]">{message}</p>;
  return { busy, run, note };
}

const Input = ({ label, value, set, type = "text" }: { label: string; value: string; set: (v: string) => void; type?: string }) => (
  <input required type={type} aria-label={label} placeholder={label} value={value} onChange={(e) => set(e.target.value)} className={field} />
);

export function Banks() {
  const [list, setList] = useState<api.Bank[]>([]);
  const [holder, setHolder] = useState("");
  const [account, setAccount] = useState("");
  const [ifsc, setIfsc] = useState("");
  const { busy, run, note } = useSubmit();
  useEffect(() => api.watchBanks(setList), []);
  return (
    <>
      {list.map((b) => (
        <div key={b.id} className={`${card} flex justify-between gap-3`}>
          <div><p className="font-semibold">{b.holder}</p><p className="text-sm text-neutral-400">••••{b.account.slice(-4)} · {b.ifsc}</p></div>
          <button onClick={() => window.confirm("Remove this account?") && api.removeBank(b.id)} className="text-sm text-red-400">Remove</button>
        </div>
      ))}
      <form className={`${card} space-y-3`} onSubmit={(e) => run(e, async () => {
        await api.addBank({ holder: holder.trim(), account: account.trim(), ifsc: ifsc.trim().toUpperCase() });
        setHolder(""); setAccount(""); setIfsc("");
      }, "Bank account added.")}>
        <Input label="Account holder name" value={holder} set={setHolder} />
        <Input label="Account number" value={account} set={setAccount} />
        <Input label="IFSC code" value={ifsc} set={setIfsc} />
        {note}
        <button disabled={busy} className={gold}>Add bank account</button>
      </form>
    </>
  );
}

export function Password({ hasPin }: { hasPin: boolean }) {
  const [oldPin, setOld] = useState("");
  const [pin, setPin] = useState("");
  const { busy, run, note } = useSubmit();
  return (
    <form className={`${card} space-y-3`} onSubmit={(e) => run(e, async () => {
      await api.savePin(pin, hasPin ? oldPin : undefined);
      setOld(""); setPin("");
    }, "Transaction password saved.")}>
      {hasPin && <Input type="password" label="Current 6-digit password" value={oldPin} set={setOld} />}
      <Input type="password" label="New 6-digit password" value={pin} set={setPin} />
      {note}
      <button disabled={busy} className={gold}>{hasPin ? "Change password" : "Set password"}</button>
    </form>
  );
}

export function Withdraw({ balance, hasPin }: { balance: number; hasPin: boolean }) {
  const [amount, setAmount] = useState("");
  const [address, setAddress] = useState("");
  const [pin, setPin] = useState("");
  const [list, setList] = useState<DocumentData[]>([]);
  const { busy, run, note } = useSubmit();
  useEffect(() => api.watchWithdrawals(setList), []);
  return (
    <>
      <form className={`${card} space-y-3`} onSubmit={(e) => run(e, async () => {
        await api.withdraw(Number(amount), address.trim(), pin);
        setAmount(""); setPin("");
      }, "Withdrawal requested.")}>
        <p className="text-sm text-neutral-400">Available: {money(balance)} USDT</p>
        <Input type="number" label="USDT amount" value={amount} set={setAmount} />
        <Input label="Your TRC-20 address" value={address} set={setAddress} />
        <Input type="password" label="Transaction password" value={pin} set={setPin} />
        {!hasPin && <p className="text-sm text-neutral-400">Set a transaction password first.</p>}
        {note}
        <button disabled={busy || !hasPin || !(Number(amount) > 0)} className={gold}>Withdraw</button>
      </form>
      {list.map((w) => (
        <div key={w.id} className={`${card} flex justify-between text-sm`}>
          <span>{money(w.amount)} USDT</span><span className="capitalize text-[#ffd966]">{w.status}</span>
        </div>
      ))}
    </>
  );
}

export function Team() {
  const [list, setList] = useState<DocumentData[]>([]);
  useEffect(() => api.watchTeam(setList), []);
  return (
    <div className={`${card} space-y-2`}>
      <p className="font-semibold">{list.length} members</p>
      {list.map((m, i) => (
        <p key={i} className="text-sm text-neutral-400">••••••{m.last4} · {m.createdAt?.toDate().toLocaleDateString("en-IN")}</p>
      ))}
    </div>
  );
}