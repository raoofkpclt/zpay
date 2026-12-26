import { useEffect, useState, type FormEvent } from "react";
import { QRCodeSVG } from "qrcode.react";
import { confirmAction, showResult } from "../../components/ConfirmModal";
import { getPaymentDetails, savePaymentDetails } from "../../service/qrService";

const NETWORK = "TRC-20";
const isAddress = (a: string) => /^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(a);

export default function PaymentQr() {
  const [address, setAddress] = useState("");
  const [saved, setSaved] = useState("");
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const typed = address.trim();

  useEffect(() => {
    getPaymentDetails()
      .then((d) => {
        setAddress(d?.address ?? "");
        setSaved(d?.address ?? "");
        setReady(true);
      })
      .catch((e) => setMessage(`Could not load (${e.code ?? "unknown"}).`));
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isAddress(typed)) return setMessage("Enter a valid TRC-20 address: 34 characters, starting with T.");
    const ok = await confirmAction({
      title: "Save wallet address?",
      message: `Users will send USDT to:\n${typed}\nIs this your wallet?`,
      confirmText: "Save",
    });
    if (ok === null) return;

    setBusy(true);
    setMessage("");
    try {
      await savePaymentDetails({ network: NETWORK, address: typed, image: "" });
      setAddress(typed);
      setSaved(typed);
      await showResult(true, "Wallet address saved.");
    } catch (err) {
      await showResult(false, `Could not save (${(err as { code?: string }).code ?? "unknown"}).`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="max-w-md space-y-4">
      <h1 className="text-2xl font-semibold">USDT receiving wallet</h1>
      <p className="text-sm text-neutral-400">Network: USDT ({NETWORK})</p>

      <label className="block text-sm text-neutral-400">
        Wallet address
        <input value={address} onChange={(e) => { setAddress(e.target.value); setMessage(""); }}
          autoComplete="off" spellCheck={false} placeholder="T..."
          className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 font-mono text-white outline-none focus:border-[#f5c542]" />
      </label>

      {isAddress(typed) && (
        <div className="space-y-2 text-center">
          <div className="mx-auto w-fit rounded-2xl bg-white p-4">
            <QRCodeSVG value={typed} size={220} />
          </div>
          <p className="break-all text-sm text-neutral-400">{typed}</p>
          <p className="text-sm text-[#ffd966]">{typed === saved ? "Live for users" : "Preview, not saved yet"}</p>
        </div>
      )}

      {message && <p role="status" className="text-sm text-[#ffd966]">{message}</p>}
      <button disabled={!ready || busy || !isAddress(typed) || typed === saved}
        className="w-full rounded-xl bg-[#f5c542] py-3 font-semibold text-black disabled:opacity-50">
        {busy ? "Saving…" : "Save wallet address"}
      </button>
    </form>
  );
}