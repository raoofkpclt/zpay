import { useEffect, useRef, useState, type FormEvent } from "react";

type Options = { title: string; message?: string; askPin?: boolean; confirmText?: string; danger?: boolean; hideCancel?: boolean };
type Request = Options & { done: (result: string | null) => void };

let open: ((r: Request) => void) | null = null;

/** Resolves to null if cancelled, otherwise the password ("" when not asked). */
export const confirmAction = (options: Options) =>
  new Promise<string | null>((done) => (open ? open({ ...options, done }) : done(null)));

/** Success or failed popup with a single OK button. */
export const showResult = (success: boolean, message: string) =>
  confirmAction({ title: success ? "✅ Success" : "❌ Failed", message, confirmText: "OK", hideCancel: true });

/** Mount once in App.tsx. */
export default function ConfirmModal() {
  const [req, setReq] = useState<Request | null>(null);
  const [pin, setPin] = useState("");
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    open = (r) => { setPin(""); setReq(r); };
    return () => { open = null; };
  }, []);

  useEffect(() => {
    if (req && !ref.current?.open) ref.current?.showModal();
  }, [req]);

  if (!req) return null;

  const close = (result: string | null) => {
    ref.current?.close();
    req.done(result);
    setReq(null);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    close(req.askPin ? pin : "");
  };

  return (
    <dialog ref={ref} onCancel={(e) => { e.preventDefault(); close(null); }}
      className="m-auto w-[90%] max-w-sm rounded-2xl border border-[#f5c542]/20 bg-[#0f0f0f] p-5 text-neutral-100 backdrop:bg-black/70">
      <form onSubmit={submit} className="space-y-4">
        <h2 className="text-lg font-semibold">{req.title}</h2>
        {req.message && <p className="whitespace-pre-line break-words text-sm text-neutral-400">{req.message}</p>}
        {req.askPin && (
          <input type="password" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required autoFocus
            placeholder="6-digit transaction password" value={pin} onChange={(e) => setPin(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3" />
        )}
        <div className="flex gap-3">
          {!req.hideCancel && (
            <button type="button" onClick={() => close(null)} className="flex-1 rounded-xl border border-white/10 py-3">Cancel</button>
          )}
          <button className={`flex-1 rounded-xl py-3 font-semibold ${req.danger ? "bg-red-600 text-white" : "bg-[#f5c542] text-black"}`}>
            {req.confirmText ?? "Confirm"}
          </button>
        </div>
      </form>
    </dialog>
  );
}