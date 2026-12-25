import { collection, doc, getDocFromServer, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "../config/firebase";

export type Wallet = { address: string; qrUrl: string; network: string };

/** QR, address and network saved by the admin (settings/paymentQr). */
export async function getWallet(): Promise<Wallet> {
  const d = (await getDocFromServer(doc(db, "settings", "paymentQr"))).data();
  return { address: d?.address ?? "", qrUrl: d?.image ?? "", network: d?.network ?? "" };
}

export async function createDeposit(amount: number, toAddress: string, network: string) {
  const user = auth.currentUser;
  if (!user) throw new Error("Log in again.");
  if (!(amount > 0)) throw new Error("Enter an amount above 0.");

  try {
    await setDoc(doc(collection(db, "deposits")), {
      userId: user.uid,
      phone: user.phoneNumber,
      amount,
      network,
      toAddress,
      status: "pending",
      createdAt: serverTimestamp(),
    });
  } catch (e) {
    if ((e as { code?: string }).code === "permission-denied")
      throw new Error("Not allowed. Your account may be blocked.");
    throw new Error("Could not submit. Try again.");
  }
}