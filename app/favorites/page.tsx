"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useEffect, useState } from "react";

export default function FavoritesPage() {
  const [items, setItems] = useState<any[]>([]);
  const [unauthorized, setUnauthorized] = useState(false);

  useEffect(() => {
    fetch("/api/favorites")
      .then(async (r) => {
        if (r.status === 401) {
          setUnauthorized(true);
          return [];
        }
        if (!r.ok) return [];
        return await r.json();
      })
      .then((d) => setItems(Array.isArray(d) ? d : []));
  }, []);

  if (unauthorized) {
    return (
      <main className="mx-auto w-full max-w-5xl px-4 md:px-0">
        <div className="rounded-[2rem] border border-stone-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-stone-100 text-stone-400">
            <Heart size={30} />
          </div>
          <h1 className="text-2xl font-bold text-emerald-950">Избранное</h1>
          <p className="mt-2 text-sm text-stone-500">Войдите в профиль, чтобы сохранять события.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl space-y-5 px-4 md:px-0">
      <h1 className="text-2xl font-bold text-emerald-950">Избранное</h1>

      {items.length === 0 ? (
        <div className="rounded-[2rem] border border-stone-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-stone-500">Вы пока ничего не добавили в избранное.</p>
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((item) => (
            <Link key={item.eventId} href={`/events/${item.event.slug}`} className="rounded-3xl border border-stone-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <p className="text-lg font-bold text-emerald-950">{item.event.title}</p>
              <p className="mt-1 text-sm text-stone-500">{item.event.venue.name}</p>
            </Link>
          ))}
        </section>
      )}
    </main>
  );
}
