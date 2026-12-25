import { collection, doc, increment, onSnapshot, query, runTransaction, serverTimestamp, setDoc, where, type Timestamp } from "firebase/firestore";
import { db } from "../config/firebase";

export type OrderType = "deposits" | "exchanges";
export type Status = "pending" | "success" | "failed";
export type Order = {
  id: string; userId: string; phone: string; amount: number; status: Status; createdAt?: Timestamp;
  rate?: number; inr?: number; payout?: string;
};

/** The TxID is the document ID, so one transaction can't be submitted twice. */
export const createDeposit = (userId: string, phone: string, amount: number, txId: string) =>
  setDoc(doc(db, "deposits", txId.toLowerCase()), {
    userId, phone, amount, status: "pending", createdAt: serverTimestamp(),
  });

/** Holds the USDT immediately, so it can't be exchanged twice. */
export async function createExchange(userId: string, phone: string, amount: number, payout: string) {
  const ref = doc(collection(db, "exchanges"));
  const userRef = doc(db, "users", userId);
  await runTransaction(db, async (tx) => {
    const user = await tx.get(userRef);
    const rates = await tx.get(doc(db, "settings", "rates"));
    const balance: number = user.data()?.balance ?? 0;
    const rate: number | undefined = rates.data()?.usdtRate;
    if (!rate) throw new Error("Rate is not set.");
    if (amount > balance) throw new Error("Not enough balance.");
    tx.set(ref, { userId, phone, amount, rate, inr: amount * rate, payout, status: "pending", createdAt: serverTimestamp() });
    tx.update(userRef, { balance: balance - amount, lastExchangeId: ref.id });
  });
}

/** Admin: approve adds a deposit to the wallet; reject refunds an exchange. */
export async function reviewOrder(type: OrderType, id: string, status: "success" | "failed") {
  const ref = doc(db, type, id);
  await runTransaction(db, async (tx) => {
    const order = (await tx.get(ref)).data();
    if (order?.status !== "pending") throw new Error("This order was already reviewed.");
    tx.update(ref, { status, reviewedAt: serverTimestamp() });
    const credit = type === "deposits" ? status === "success" : status === "failed";
    if (credit) tx.update(doc(db, "users", order.userId), { balance: increment(order.amount) });
  });
}

/** Live list. Pass a userId for one user, or nothing for all (admin). */
export function watchOrders(type: OrderType, onData: (o: Order[]) => void, onError: (e: Error) => void, userId?: string) {
  const ref = collection(db, type);
  return onSnapshot(userId ? query(ref, where("userId", "==", userId)) : ref, (snap) => {
    const list = snap.docs.map((d) => ({ ...(d.data() as Order), id: d.id }));
    onData(list.sort((a, b) => (b.createdAt?.toMillis() ?? Date.now()) - (a.createdAt?.toMillis() ?? Date.now())));
  }, onError);
}

export const watchBalance = (userId: string, onData: (n: number) => void) =>
  onSnapshot(doc(db, "users", userId), (d) => onData(d.data()?.balance ?? 0));