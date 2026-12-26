import { useEffect, useState } from "react";

type Coin = { id: string; name: string; symbol: string; image: string; current_price: number; price_change_percentage_24h: number | null };
type Item = { id: string; title: string; sub: string; image?: string; link?: string; price?: number; change?: number };

const API = import.meta.env.VITE_MARKET_API?.replace(/\/+$/, ""); // your Cloudflare Worker URL
const tabs = ["Crypto", "Stocks", "News"] as const;
type Tab = (typeof tabs)[number];

const sources: Record<Tab, { url?: string; map: (data: any) => Item[] }> = {
  Crypto: {
    url: API && `${API}/crypto`,
    map: (d: Coin[]) => d.map((c) => ({ id: c.id, title: c.name, sub: c.symbol.toUpperCase(), image: c.image, price: c.current_price, change: c.price_change_percentage_24h ?? 0 })),
  },
  Stocks: { url: API && `${API}/stocks`, map: (d: Item[]) => d },
  News: { url: API && `${API}/news`, map: (d: Item[]) => d },
};

function Row({ item }: { item: Item }) {
  const body = (
    <>
      {item.image
        ? <img src={item.image} alt="" className="h-9 w-9 shrink-0 rounded-full" />
        : <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f5c542]/15 font-semibold text-[#f5c542]">{(item.sub || item.title)[0]}</span>}
      <div className="min-w-0 flex-1">
        <p className={`font-medium text-white ${item.link ? "line-clamp-2 text-sm" : "truncate"}`}>{item.title}</p>
        <p className="truncate text-xs text-neutral-400">{item.sub}</p>
      </div>
      {item.price !== undefined && (
        <div className="text-right tabular-nums">
          <p className="font-semibold text-white">₹{item.price.toLocaleString("en-IN")}</p>
          <p className={`text-xs ${(item.change ?? 0) < 0 ? "text-red-400" : "text-green-400"}`}>{(item.change ?? 0) > 0 ? "+" : ""}{(item.change ?? 0).toFixed(2)}%</p>
        </div>
      )}
    </>
  );
  const style = "flex items-center gap-3 border-b border-white/10 py-3";
  return item.link
    ? <a href={item.link} target="_blank" rel="noreferrer" className={style}>{body}</a>
    : <div className={style}>{body}</div>;
}

function List({ tab }: { tab: Tab }) {
  const [items, setItems] = useState<Item[]>([]);
  const [error, setError] = useState(false);
  const { url, map } = sources[tab];

  useEffect(() => {
    if (!url) return;
    let active = true;
    const load = () =>
      fetch(url)
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((d) => { if (active) { setItems(map(d)); setError(false); } })
        .catch(() => active && setError(true));
    load();
    const timer = setInterval(load, tab === "News" ? 600_000 : 60_000);
    return () => { active = false; clearInterval(timer); };
  }, [url, map, tab]);

  if (!items.length)
    return <p className="py-6 text-center text-sm text-neutral-400">{!url ? "Market server is not set." : error ? "Unavailable. Retrying…" : "Loading…"}</p>;

  return (
    <div>
      {error && <p className="text-xs text-[#ffd966]">Showing older data.</p>}
      {items.map((i) => <Row key={i.id} item={i} />)}
      <p className="mt-2 text-right text-xs text-neutral-500">
        Data: {tab === "Crypto" ? "CoinGecko" : tab === "Stocks" ? "Yahoo Finance" : "News publishers"}
      </p>
    </div>
  );
}

export default function MarketInfo() {
  const [tab, setTab] = useState<Tab>("Crypto");

  return (
    <section className="space-y-3 rounded-2xl border border-white/10 bg-[#111318] p-3">
      <h2 className="font-semibold">Markets</h2>
      <div className="grid grid-cols-3 gap-2">
        {tabs.map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)}
            className={`min-h-11 rounded-full text-sm ${tab === t ? "bg-[#f5c542] text-black" : "bg-white/5"}`}>{t}</button>
        ))}
      </div>
      <List key={tab} tab={tab} />
    </section>
  );
}