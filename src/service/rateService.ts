import { collection, doc, getDoc, getDocs, limit, orderBy, query, serverTimestamp, writeBatch } from "firebase/firestore";
import { db } from "../config/firebase";

// usdtRate = price of 1 USDT in INR
export type Rates = { usdtRate: number };
export type RateDay = Rates & { date: string };

// YYYY-MM-DD in Indian time
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

export async function getRates(): Promise<Rates | null> {
  const snap = await getDoc(doc(db, "settings", "rates"));
  return snap.exists() ? (snap.data() as Rates) : null;
}

/** Saves the current rate and today's history entry together. */
export async function saveRates(rates: Rates) {
  const date = today();
  const data = { ...rates, date, updatedAt: serverTimestamp() };
  const batch = writeBatch(db);
  batch.set(doc(db, "settings", "rates"), data);
  batch.set(doc(db, "rateHistory", date), data);
  await batch.commit();
}

export async function getRateHistory(): Promise<RateDay[]> {
  const snap = await getDocs(query(collection(db, "rateHistory"), orderBy("date", "desc"), limit(10)));
  return snap.docs.map((d) => d.data() as RateDay);
}