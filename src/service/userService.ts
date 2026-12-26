import { collection, doc, getDoc, getDocs, query, serverTimestamp, setDoc, updateDoc, where, writeBatch, type Timestamp } from "firebase/firestore";
import type { User } from "firebase/auth";
import { db } from "../config/firebase";

export type AppUser = {
  uid: string; phone?: string; name?: string; role?: string; blocked?: boolean; createdAt?: Timestamp;
  inviteCode?: string; plan?: string; balance?: number; hasPin?: boolean;
};
export type Txn = {
  id: string; amount: number; status?: string; createdAt?: Timestamp;
  inr?: number; rate?: number; payout?: string; address?: string; toAddress?: string; network?: string;
};
export type TxnType = "deposits" | "withdrawals" | "exchanges";
export type BankAccount = { id: string; holder: string; account: string; ifsc: string };

/** The ID users see in Settings; it is also their own invite code. */
export const userCode = (uid: string) => uid.slice(0, 8).toUpperCase();

/** Call right after OTP verification, so every mobile user appears in the admin list. */
export async function ensureUser(user: User): Promise<AppUser> {
  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) return { ...(snap.data() as AppUser), uid: user.uid };
  const data = { phone: user.phoneNumber ?? "", role: "user", blocked: false, createdAt: serverTimestamp() };
  await setDoc(ref, data);
  return { uid: user.uid, phone: data.phone, role: "user", blocked: false };
}

const newestFirst = (a: { createdAt?: Timestamp }, b: { createdAt?: Timestamp }) =>
  (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0);

export async function getUsers(): Promise<AppUser[]> {
  const snap = await getDocs(collection(db, "users"));
  return snap.docs
    .map((d) => ({ ...(d.data() as AppUser), uid: d.id }))
    .filter((u) => u.role !== "admin")
    .sort(newestFirst);
}

export async function getUser(uid: string): Promise<AppUser | null> {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? { ...(snap.data() as AppUser), uid } : null;
}

export const setBlocked = (uid: string, blocked: boolean) => updateDoc(doc(db, "users", uid), { blocked });

export async function getHistory(type: TxnType, uid: string): Promise<Txn[]> {
  const snap = await getDocs(query(collection(db, type), where("userId", "==", uid)));
  return snap.docs.map((d) => ({ ...(d.data() as Txn), id: d.id })).sort(newestFirst);
}

export async function getBankAccounts(uid: string): Promise<BankAccount[]> {
  const snap = await getDocs(collection(db, "users", uid, "banks"));
  return snap.docs.map((d) => ({ ...(d.data() as BankAccount), id: d.id }));
}

/** Removes a forgotten transaction password so the user can set a new one. */
export async function resetPin(uid: string) {
  const batch = writeBatch(db);
  batch.delete(doc(db, "pins", uid));
  batch.update(doc(db, "users", uid), { hasPin: false });
  await batch.commit();
}