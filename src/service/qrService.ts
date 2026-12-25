import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "../config/firebase";

const ref = () => doc(db, "settings", "paymentQr");

export type PaymentDetails = { network: string; address: string; image: string };

export async function getPaymentDetails(): Promise<PaymentDetails | null> {
  const snap = await getDoc(ref());
  return snap.exists() ? (snap.data() as PaymentDetails) : null;
}

/** Shrinks the image so it fits inside a Firestore document (1 MB limit). */
export async function prepareQr(file: File): Promise<string> {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 800 / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  let data = canvas.toDataURL("image/png");
  if (data.length > 700_000) data = canvas.toDataURL("image/jpeg", 0.9);
  if (data.length > 700_000) throw new Error("Image is too large. Crop it to just the code.");
  return data;
}

/** Overwrites the same document, so the old details are removed automatically. */
export const savePaymentDetails = (details: PaymentDetails) =>
  setDoc(ref(), { ...details, updatedAt: serverTimestamp() });