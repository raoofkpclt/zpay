import { useRef, useState, type FormEvent } from "react";
import type { ConfirmationResult } from "firebase/auth";
import { resetPinWithOtp, sendResetOtp } from "../../service/settingsService";
import { card, field, gold } from "./Shared";

export default function ForgotPassword() {
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmationResult | null>(null);
  const [otp, setOtp] = useState("");
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    setMessage("");
    try {
      await task();
    } catch (e) {
      const x = e as { code?: string; message: string };
      setMessage(
        x.code === "auth/invalid-verification-code" ? "That OTP is incorrect."
        : x.code === "auth/too-many-requests" ? "Too many attempts. Try again later."
        : x.message,
      );
    } finally {
      setBusy(false);
    }
  };

  const send = () => run(async () => setConfirm(await sendResetOtp(box.current!)));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    run(async () => {
      await resetPinWithOtp(confirm!, otp, pin);
      setConfirm(null);
      setOtp("");
      setPin("");
      setOpen(false);
      setMessage("Password changed.");
    });
  };

  const digits = (v: string) => v.replace(/\D/g, "");

  return (
    <div className="space-y-3">
      <button type="button" onClick={() => setOpen((v) => !v)} className="text-sm text-[#f5c542]">
        {open ? "Cancel" : "Forgot password?"}
      </button>

      {open && (
        <form onSubmit={submit} className={`${card} space-y-3`}>
          {!confirm ? (
            <button type="button" onClick={send} disabled={busy} className={gold}>
              {busy ? "Sending…" : "Send OTP to my mobile"}
            </button>
          ) : (
            <>
              <input required inputMode="numeric" autoComplete="one-time-code" maxLength={6} aria-label="OTP" placeholder="Enter OTP"
                value={otp} onChange={(e) => setOtp(digits(e.target.value))} className={field} />
              <input required type="password" inputMode="numeric" maxLength={6} aria-label="New password" placeholder="New 6-digit password"
                value={pin} onChange={(e) => setPin(digits(e.target.value))} className={field} />
              <button disabled={busy || otp.length !== 6 || pin.length !== 6} className={gold}>
                {busy ? "Saving…" : "Reset password"}
              </button>
              <button type="button" onClick={send} disabled={busy} className="text-sm text-neutral-400">Resend OTP</button>
            </>
          )}
        </form>
      )}

      <div ref={box} />
      {message && <p role="status" className="text-sm text-[#ffd966]">{message}</p>}
    </div>
  );
}