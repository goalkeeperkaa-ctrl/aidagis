"use client";

import Image from "next/image";
import Link from "next/link";
import { Calendar, MapPin, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { EventActions } from "@/components/events/event-actions";
import { useCitySelection } from "@/lib/use-city-selection";

type Category = { id: string; name: string };
type EventItem = {
  id: string;
  slug: string;
  title: string;
  coverUrl: string | null;
  priceFrom: number | null;
  venue: { name: string };
  occurrences: { id: string; startsAt: string }[];
};

type StateMap = Record<string, { favorite: boolean; going: boolean }>;

export function FeedClient() {
  const { cities, cityId, setCityId, selectedCity, ready } = useCitySelection();
  const [categories, setCategories] = useState<Category[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [states, setStates] = useState<StateMap>({});
  const [q, setQ] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((list: Category[]) => setCategories([{ id: "all", name: "Все" }, ...list]))
      .catch(() => undefined);
  }, []);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    params.set("limit", "30");
    if (cityId) params.set("cityId", cityId);
    if (q.trim()) params.set("q", q.trim());
    if (activeCategory !== "all") params.set("categoryIds", activeCategory);
    return params.toString();
  }, [activeCategory, cityId, q]);

  useEffect(() => {
    if (!ready) return;
    setLoading(true);
    fetch(`/api/events?${query}`)
      .then((r) => r.json())
      .then((data) => setEvents(data.items ?? []))
      .finally(() => setLoading(false));
  }, [query, ready]);

  useEffect(() => {
    if (events.length === 0) return;
    const ids = events.map((x) => x.id).join(",");
    fetch(`/api/events/states?eventIds=${ids}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        const favorites = new Set<string>(data.favorites ?? []);
        const going = new Set<string>(data.going ?? []);
        const next: StateMap = {};
        for (const event of events) {
          next[event.id] = { favorite: favorites.has(event.id), going: going.has(event.id) };
        }
        setStates(next);
      })
      .catch(() => undefined);
  }, [events]);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 md:px-0">
      <section className="rounded-[2.2rem] bg-emerald-900 p-7 text-white shadow-2xl shadow-emerald-900/20 md:p-10">
        <p className="mb-2 inline-flex rounded-lg bg-orange-500 px-3 py-1 text-xs font-bold uppercase tracking-wide">Главное событие</p>
        <h2 className="mb-3 text-3xl font-bold leading-tight md:text-5xl">Культурная неделя Aidagis</h2>
        <p className="max-w-2xl text-sm text-emerald-100 md:text-base">Подборка выставок, лекций, концертов и мастер-классов в вашем городе. Стильная афиша в одном приложении.</p>
      </section>

      <section className="space-y-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[220px,1fr]">
          <select value={cityId} onChange={(e) => setCityId(e.target.value)} className="rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm font-medium text-stone-700 shadow-sm">
            {cities.map((city) => (
              <option key={city.id} value={city.id}>
                {city.name}
              </option>
            ))}
          </select>

          <label className="flex items-center gap-2 rounded-2xl border border-stone-200 bg-white px-4 py-3 shadow-sm">
            <Search size={18} className="text-stone-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Поиск событий ${selectedCity ? `в ${selectedCity.name}` : ""}`} className="w-full bg-transparent text-sm outline-none placeholder:text-stone-400" />
          </label>
        </div>

        <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-medium transition ${
                activeCategory === cat.id ? "bg-emerald-900 text-white shadow-lg shadow-emerald-900/20" : "border border-stone-200 bg-white text-stone-600 hover:border-emerald-900/30"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <h1 className="text-2xl font-bold text-emerald-950 md:text-3xl">Ближайшие события</h1>
          <span className="text-sm text-stone-500">{events.length} событий</span>
        </div>

        {loading ? <p className="rounded-2xl border border-stone-100 bg-white p-6 text-sm text-stone-500">Загрузка...</p> : null}
        {!loading && events.length === 0 ? <p className="rounded-2xl border border-stone-100 bg-white p-6 text-sm text-stone-500">Ничего не нашли</p> : null}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {events.map((event) => {
            const state = states[event.id] ?? { favorite: false, going: false };
            const start = event.occurrences[0] ? new Date(event.occurrences[0].startsAt).toLocaleString("ru-RU") : "Дата уточняется";

            return (
              <article key={event.id} className="group flex h-full flex-col rounded-[2rem] border border-stone-100 bg-white p-3 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
                <div className="relative mb-4 h-52 overflow-hidden rounded-[1.5rem]">
                  {event.coverUrl ? (
                    <Image src={event.coverUrl} alt={event.title} fill className="object-cover transition duration-500 group-hover:scale-105" sizes="(max-width: 768px) 100vw, 33vw" />
                  ) : null}
                </div>

                <div className="flex flex-1 flex-col px-2 pb-2">
                  <div className="mb-2 flex items-center gap-1 text-xs font-semibold text-orange-600">
                    <Calendar size={12} />
                    {start}
                  </div>

                  <h3 className="mb-3 text-xl font-bold leading-tight text-emerald-950">{event.title}</h3>

                  <div className="mt-auto space-y-3">
                    <div className="flex items-center gap-1 text-xs text-stone-500">
                      <MapPin size={12} />
                      <span className="truncate">{event.venue.name}</span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-stone-100 px-3 py-1 text-sm font-bold text-emerald-900">{event.priceFrom ? `от ${event.priceFrom} ₽` : "Бесплатно"}</span>
                      <Link href={`/events/${event.slug}`} className="rounded-xl bg-emerald-900 px-3 py-2 text-xs font-semibold text-white">
                        Подробнее
                      </Link>
                    </div>

                    <EventActions
                      eventId={event.id}
                      initialFavorite={state.favorite}
                      initialGoing={state.going}
                      onChange={(next) => setStates((prev) => ({ ...prev, [event.id]: next }))}
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
