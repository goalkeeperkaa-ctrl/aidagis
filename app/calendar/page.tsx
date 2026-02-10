"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCitySelection } from "@/lib/use-city-selection";

export default function CalendarPage() {
  const { cities, cityId, setCityId, ready } = useCitySelection();
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!ready) return;
    const params = new URLSearchParams();
    params.set("dateFrom", `${date}T00:00:00.000Z`);
    params.set("dateTo", `${date}T23:59:59.999Z`);
    params.set("limit", "50");
    if (cityId) params.set("cityId", cityId);

    setLoading(true);
    fetch(`/api/events?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => setItems(d.items ?? []))
      .finally(() => setLoading(false));
  }, [cityId, date, ready]);

  return (
    <main className="mx-auto w-full max-w-5xl space-y-5 px-4 md:px-0">
      <h1 className="text-2xl font-bold text-emerald-950">Календарь</h1>

      <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
        <select value={cityId} onChange={(e) => setCityId(e.target.value)} className="rounded-2xl border border-stone-200 bg-white px-4 py-3 shadow-sm">
          {cities.map((city) => (
            <option key={city.id} value={city.id}>
              {city.name}
            </option>
          ))}
        </select>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="rounded-2xl border border-stone-200 bg-white px-4 py-3 shadow-sm" />
      </div>

      <section className="space-y-3">
        {loading ? <p className="rounded-3xl border border-stone-200 bg-white p-5 text-sm text-stone-500">Загрузка...</p> : null}
        {!loading && items.length === 0 ? <p className="rounded-3xl border border-stone-200 bg-white p-5 text-sm text-stone-500">Ничего не найдено</p> : null}
        {items.map((event) => (
          <Link key={event.id} href={`/events/${event.slug}`} className="block rounded-3xl border border-stone-100 bg-white p-4 shadow-sm transition hover:shadow-md">
            <p className="font-bold text-emerald-950">{event.title}</p>
            <p className="text-xs text-stone-500">{event.occurrences[0] ? new Date(event.occurrences[0].startsAt).toLocaleString("ru-RU") : "Без даты"}</p>
          </Link>
        ))}
      </section>
    </main>
  );
}
