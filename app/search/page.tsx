"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { useCitySelection } from "@/lib/use-city-selection";

export default function SearchPage() {
  const { cities, cityId, setCityId } = useCitySelection();
  const [q, setQ] = useState("");
  const [items, setItems] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  async function loadHistory() {
    const res = await fetch("/api/search-history");
    if (res.ok) setHistory(await res.json());
  }

  useEffect(() => {
    loadHistory();
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!q.trim()) return;

    const params = new URLSearchParams({ q: q.trim(), limit: "30" });
    if (cityId) params.set("cityId", cityId);

    setLoading(true);
    const res = await fetch(`/api/events?${params.toString()}`);
    const data = await res.json();
    setItems(data.items ?? []);

    await fetch("/api/search-history", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: q.trim() })
    });
    loadHistory();
    setLoading(false);
  }

  return (
    <main className="mx-auto w-full max-w-5xl space-y-5 px-4 md:px-0">
      <h1 className="text-2xl font-bold text-emerald-950">Поиск</h1>

      <form onSubmit={onSubmit} className="grid grid-cols-1 gap-2 md:grid-cols-[220px,1fr,auto]">
        <select value={cityId} onChange={(e) => setCityId(e.target.value)} className="rounded-2xl border border-stone-200 bg-white px-4 py-3 shadow-sm">
          {cities.map((city) => (
            <option key={city.id} value={city.id}>
              {city.name}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 rounded-2xl border border-stone-200 bg-white px-4 py-3 shadow-sm">
          <Search size={16} className="text-stone-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} className="w-full bg-transparent outline-none" placeholder="Название, место, описание" />
        </label>
        <button className="rounded-2xl bg-emerald-900 px-5 py-3 text-sm font-semibold text-white">Найти</button>
      </form>

      <section className="rounded-3xl border border-stone-200 bg-white p-4 shadow-sm">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-emerald-950">История</h2>
          <button onClick={() => fetch("/api/search-history", { method: "DELETE" }).then(loadHistory)} className="text-xs text-stone-500 hover:text-emerald-900">
            Очистить
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {history.map((h) => (
            <button key={h.id} onClick={() => setQ(h.query)} className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs">
              {h.query}
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        {loading ? <p className="rounded-3xl border border-stone-200 bg-white p-5 text-sm text-stone-500">Загрузка...</p> : null}
        {!loading && items.length === 0 ? <p className="rounded-3xl border border-stone-200 bg-white p-5 text-sm text-stone-500">Ничего не найдено</p> : null}
        {items.map((event) => (
          <Link key={event.id} href={`/events/${event.slug}`} className="block rounded-3xl border border-stone-100 bg-white p-4 shadow-sm transition hover:shadow-md">
            <p className="font-bold text-emerald-950">{event.title}</p>
            <p className="text-xs text-stone-500">{event.venue.name}</p>
          </Link>
        ))}
      </section>
    </main>
  );
}
