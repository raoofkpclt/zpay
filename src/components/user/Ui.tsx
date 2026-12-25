import { type InputHTMLAttributes, type ReactNode } from "react";
import Logo from "../Logo";

export const Shell = ({ title, children }: { title: string; children: ReactNode }) => (
  <main className="flex min-h-dvh flex-col bg-teal-950 sm:items-center sm:justify-center sm:p-6">
    <header className="px-6 pb-6 pt-8 text-center sm:pt-0">
      <Logo className="w-36 sm:w-44" />
      <h1 className="mt-5 text-2xl font-bold text-white sm:hidden">{title}</h1>
    </header>
    <section className="w-full flex-1 space-y-4 rounded-t-3xl bg-white p-5 sm:max-w-md sm:flex-none sm:rounded-2xl sm:p-8">
      <h1 className="hidden text-center text-3xl font-bold text-teal-950 sm:block">{title}</h1>
      {children}
    </section>
  </main>
);

export const Field = ({ label, ...p }: { label: string } & InputHTMLAttributes<HTMLInputElement>) => (
  <label className="block text-sm font-medium text-slate-700">
    {label}
    <input required {...p} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-teal-600" />
  </label>
);

export const btn = "w-full rounded-lg bg-amber-400 py-3 font-semibold text-teal-950 hover:bg-amber-300 disabled:opacity-50";