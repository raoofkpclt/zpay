import { useOutletContext } from "react-router-dom";
import type { DocumentData } from "firebase/firestore";

export type Row = DocumentData & { id: string };
export type WalletData = { balance: number; rate: number; address: string; deposits: Row[]; exchanges: Row[] };
export const useWallet = () => useOutletContext<WalletData>();

export const card = "rounded-2xl border border-white/10 bg-[#111318] p-5 md:p-6";
export const field = "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base text-white outline-none focus:border-[#f5c542]";
export const gold = "block w-full rounded-xl bg-[#f5c542] py-3 text-center font-semibold text-black disabled:opacity-40";
export const money = (n: number) => n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });