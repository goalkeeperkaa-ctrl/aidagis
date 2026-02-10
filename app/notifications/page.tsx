"use client";

import { useEffect, useState } from "react";

export default function NotificationsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [unauthorized, setUnauthorized] = useState(false);

  async function load() {
    const res = await fetch("/api/notifications");
    if (res.status === 401) {
      setUnauthorized(true);
      return;
    }
    if (res.ok) {
      setUnauthorized(false);
      setItems(await res.json());
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (unauthorized) {
    return (
      <main className="mx-auto w-full max-w-5xl px-4 md:px-0">
        <div className="rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-emerald-950">Уведомления</h1>
          <p className="mt-2 text-sm text-stone-500">Войдите в профиль, чтобы видеть уведомления.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl space-y-5 px-4 md:px-0">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-emerald-950">Уведомления</h1>
        <button onClick={() => fetch("/api/notifications/read", { method: "POST" }).then(load)} className="rounded-xl bg-emerald-900 px-3 py-2 text-xs font-semibold text-white">
          Прочитать все
        </button>
      </div>
      <section className="space-y-3">
        {items.length === 0 ? <p className="rounded-3xl border border-stone-200 bg-white p-5 text-sm text-stone-500">Новых уведомлений нет</p> : null}
        {items.map((item) => (
          <article key={item.id} className={`rounded-3xl border p-4 shadow-sm ${item.isRead ? "border-stone-200 bg-white" : "border-orange-200 bg-orange-50"}`}>
            <p className="font-semibold text-emerald-950">{item.title}</p>
            <p className="mt-1 text-sm text-stone-600">{item.body}</p>
          </article>
        ))}
      </section>
    </main>
  );
}
