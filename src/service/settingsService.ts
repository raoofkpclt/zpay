import { addDoc, collection, deleteDoc, doc, getDoc, onSnapshot, query, runTransaction, serverTimestamp, setDoc, updateDoc, where, writeBatch, type DocumentData } from "firebase/firestore";
import { reauthenticateWithPhoneNumber, RecaptchaVerifier, type ConfirmationResult } from "firebase/auth";
import { auth, db } from "../config/firebase";

export type Bank = { id: string; holder: string; account: string; ifsc: string };
type Rows = (rows: DocumentData[]) => void;

const me = () => auth.currentUser!;
export const myCode = () => me().uid.slice(0, 8).toUpperCase();
export const inviteLink = () => `${window.location.origin}/register?code=${myCode()}`;

export const watchProfile = (cb: (d: DocumentData) => void) =>
  onSnapshot(doc(db, "users", me().uid), (s) => cb(s.data() ?? {}));

export async function getSupportUrl(): Promise<string> {
  return (await getDoc(doc(db, "settings", "support"))).data()?.url ?? "";
}

/* Bank accounts */
const banks = () => collection(db, "users", me().uid, "banks");
export const watchBanks = (cb: (b: Bank[]) => void) =>
  onSnapshot(banks(), (s) => cb(s.docs.map((d) => ({ ...(d.data() as Omit<Bank, "id">), id: d.id }))));
export async function addBank(b: Omit<Bank, "id">) {
  if (!/^\d{9,18}$/.test(b.account)) throw new Error("Enter a valid account number.");
  if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(b.ifsc)) throw new Error("Enter a valid IFSC code.");
  await addDoc(banks(), b);
}
export const removeBank = (id: string) => deleteDoc(doc(banks(), id));

/* Transaction password: only a slow salted hash is stored, and it cannot be read back. */
async function hashPin(pin: string) {
  if (!/^\d{6}$/.test(pin)) throw new Error("Password must be 6 digits.");
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(pin), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(me().uid), iterations: 200000 }, key, 256);
  return Array.from(new Uint8Array(bits), (x) => x.toString(16).padStart(2, "0")).join("");
}
export async function savePin(pin: string, oldPin?: string) {
  const ref = doc(db, "pins", me().uid);
  const hash = await hashPin(pin);
  if (oldPin !== undefined) return setDoc(ref, { hash, oldHash: await hashPin(oldPin) });
  await setDoc(ref, { hash });
  await updateDoc(doc(db, "users", me().uid), { hasPin: true });
}

/* Forgot password: verify the registered mobile again, then set a new one. */
let verifier: RecaptchaVerifier | null = null;
export function sendResetOtp(box: HTMLElement) {
  verifier?.clear();
  box.innerHTML = "<div></div>";
  verifier = new RecaptchaVerifier(auth, box.firstElementChild as HTMLElement, { size: "invisible" });
  return reauthenticateWithPhoneNumber(me(), me().phoneNumber!, verifier);
}
export async function resetPinWithOtp(confirmation: ConfirmationResult, otp: string, pin: string) {
  const hash = await hashPin(pin);
  await confirmation.confirm(otp);
  await me().getIdToken(true); // so the rules see the fresh OTP login
  await setDoc(doc(db, "pins", me().uid), { hash });
}

/* Withdraw USDT: holds the balance until the admin reviews it. */
export async function withdraw(amount: number, address: string, pin: string) {
  if (!(amount > 0)) throw new Error("Enter an amount above 0.");
  if (!/^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(address)) throw new Error("Enter a valid TRC-20 address.");
  const hash = await hashPin(pin);
  const order = doc(collection(db, "withdrawals"));
  const user = doc(db, "users", me().uid);
  await runTransaction(db, async (t) => {
    const balance = Number((await t.get(user)).data()?.balance ?? 0);
    if (amount > balance) throw new Error("Not enough USDT balance.");
    t.set(order, { userId: me().uid, phone: me().phoneNumber, amount, address, status: "pending", createdAt: serverTimestamp() });
    t.set(doc(db, "pinChecks", order.id), { hash });
    t.update(user, { balance: balance - amount, lastWithdrawalId: order.id });
  });
}
export const watchWithdrawals = (cb: Rows) =>
  onSnapshot(query(collection(db, "withdrawals"), where("userId", "==", me().uid)), (s) =>
    cb(s.docs.map((d) => ({ ...d.data(), id: d.id }))));

/* Team */
export async function ensureReferral() {
  const code = (await getDoc(doc(db, "users", me().uid))).data()?.inviteCode;
  if (!code || code === myCode()) return;
  const batch = writeBatch(db);
  batch.set(doc(db, "referrals", me().uid), { code, last4: me().phoneNumber!.slice(-4), createdAt: serverTimestamp() });
  await batch.commit(); // rejected if already saved
}
export const watchTeam = (cb: Rows) =>
  onSnapshot(query(collection(db, "referrals"), where("code", "==", myCode())), (s) => cb(s.docs.map((d) => d.data())));