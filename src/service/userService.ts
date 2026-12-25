import { collection, doc, getDoc, getDocs, query, serverTimestamp, setDoc, updateDoc, where, type Timestamp } from "firebase/firestore";
import type { User } from "firebase/auth";
import { db } from "../config/firebase";

export type AppUser = { uid: string; phone?: string; name?: string; role?: string; blocked?: boolean; createdAt?: Timestamp };
export type Txn = { id: string; amount: number; status?: string; createdAt?: Timestamp };
export type TxnType = "deposits" | "withdrawals" | "exchanges";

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
