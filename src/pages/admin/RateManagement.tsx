import { useEffect, useState, type FormEvent } from "react";
import { getRateHistory, getRates, saveRates, type RateDay, type Rates } from "../../service/rateService";

export default function RateManagement() {
  const [rate, setRate] = useState("");
  const [current, setCurrent] = useState<Rates | null>(null);
  const [history, setHistory] = useState<RateDay[]>([]);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    Promise.all([getRates(), getRateHistory()])
      .then(([r, h]) => {
        if (r) {
          setCurrent(r);
          setRate(String(r.usdtRate));
        }
        setHistory(h);
        setReady(true);
      })
      .catch((e) => setMessage(`Could not load rate (${e.code ?? "unknown"}).`));
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    console.log(current)
    const value = Number(rate);
    if (!Number.isFinite(value) || value <= 0) return setMessage("Enter a rate above 0.");

    // The service still expects all three fields, so keep the other two as they are.
    const rates: Rates = { usdtRate: value };

    setBusy(true);
    setMessage("");
    try {
      await saveRates(rates);
      setCurrent(rates);
      setMessage("Rate saved.");
      setHistory(await getRateHistory());
    } catch (err) {
      setMessage(`Something went wrong (${(err as { code?: string }).code ?? "unknown"}).`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-2xl font-semibold">Rate Management</h1>

      <form onSubmit={submit} className="space-y-4 rounded-2xl border border-[#f5c542]/20 bg-[#0f0f0f] p-5">
        <label className="block text-sm text-neutral-400">
          1 USDT = ? INR
          <input type="number" inputMode="decimal" step="any" min="0" required placeholder="92.76" value={rate}
            onChange={(e) => setRate(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base text-white outline-none focus:border-[#f5c542]" />
        </label>
        {message && <p role="status" className="text-sm text-[#ffd966]">{message}</p>}
        <button disabled={!ready || busy} className="w-full rounded-xl bg-[#f5c542] py-3 font-semibold text-black disabled:opacity-50">
          {busy ? "Saving…" : "Save rate"}
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0f0f0f]">
        <table className="w-full text-left text-sm">
          <thead className="text-neutral-400">
            <tr>
              <th className="px-4 py-3 font-medium">Date</th>
              <th className="px-4 py-3 font-medium">1 USDT in INR</th>
            </tr>
          </thead>
          <tbody>
            {history.map((r) => (
              <tr key={r.date} className="border-t border-white/10">
                <td className="px-4 py-3">{r.date}</td>
                <td className="px-4 py-3">₹{r.usdtRate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}