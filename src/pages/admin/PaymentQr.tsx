import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { getPaymentDetails, prepareQr, savePaymentDetails, type PaymentDetails } from "../../service/qrService";

const empty: PaymentDetails = { network: "USDT (TRC-20)", address: "", image: "" };
const input = "mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-[#f5c542]";

export default function PaymentQr() {
  const [form, setForm] = useState(empty);
  const [saved, setSaved] = useState(empty);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    getPaymentDetails()
      .then((d) => {
        if (d) {
          const details = { ...empty, ...d };
          setForm(details);
          setSaved(details);
        }
        setReady(true);
      })
      .catch((e) => setMessage(`Could not load (${e.code ?? "unknown"}).`));
  }, []);

  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setMessage("");
    try {
      const image = await prepareQr(file);
      setForm((f) => ({ ...f, image }));
    } catch (err) {
      setMessage((err as Error).message);
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const details = { ...form, address: form.address.trim() };
    if (!/^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(details.address))
      return setMessage("Enter a valid TRC-20 address: 34 characters, starting with T.");
    if (!details.image) return setMessage("Upload the QR code image.");
    if (saved.address && details.address !== saved.address && details.image === saved.image)
      return setMessage("The address changed. Upload its new QR code too.");
    if (!window.confirm(`Users will send money to:\n${details.address}\nDoes the QR code match this address?`)) return;

    setBusy(true);
    try {
      await savePaymentDetails(details);
      setForm(details);
      setSaved(details);
      setMessage("Payment details saved.");
    } catch (err) {
      setMessage(`Could not save (${(err as { code?: string }).code ?? "unknown"}).`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="max-w-md space-y-4">
      <h1 className="text-2xl font-semibold">Payment details</h1>
      <p className="text-sm text-neutral-400">Network: {form.network}</p>
      {form.image && <img src={form.image} alt="Deposit QR code" className="w-full rounded-2xl bg-white p-3" />}
      <label className="block text-sm text-neutral-400">
        QR code image
        <input type="file" accept="image/*" onChange={pick} className="mt-1 block w-full" />
      </label>
      <label className="block text-sm text-neutral-400">
        Wallet address
        <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })}
          autoComplete="off" spellCheck={false} className={input} />
      </label>
      {message && <p role="status" className="text-sm text-[#ffd966]">{message}</p>}
      <button disabled={!ready || busy}
        className="w-full rounded-xl bg-[#f5c542] py-3 font-semibold text-black disabled:opacity-50">
        {busy ? "Saving…" : "Save details"}
      </button>
    </form>
  );
}