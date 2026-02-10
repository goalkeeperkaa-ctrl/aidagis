"use client";

import Link from "next/link";
import { LogOut, Settings } from "lucide-react";
import { useEffect, useState } from "react";
import { signIn, signOut, useSession } from "next-auth/react";
import { useCitySelection } from "@/lib/use-city-selection";

const STORAGE_KEY = "aidagis-city-id";

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const { cities } = useCitySelection();
  const [profile, setProfile] = useState<any>(null);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (status === "authenticated") {
      fetch("/api/profile")
        .then((r) => r.json())
        .then(setProfile);
    }
  }, [status]);

  if (status === "loading") {
    return <main className="p-4 text-sm text-stone-500">Загрузка...</main>;
  }

  if (!session) {
    return (
      <main className="mx-auto w-full max-w-xl space-y-4 px-4 md:px-0">
        <h1 className="text-2xl font-bold text-emerald-950">Профиль</h1>
        <div className="space-y-4 rounded-[2rem] border border-stone-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-stone-500">Войдите по email magic link</p>
          <div className="flex gap-2">
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="flex-1 rounded-2xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm outline-none" />
            <button onClick={() => signIn("nodemailer", { email, callbackUrl: "/profile" })} className="rounded-2xl bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white">
              Войти
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 px-4 md:px-0">
      <div className="rounded-[2rem] border border-stone-200 bg-white p-6 shadow-sm md:p-8">
        <div className="mb-5 flex items-center gap-4">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-stone-100 text-2xl font-bold text-emerald-900">{(profile?.name ?? "A").slice(0, 1).toUpperCase()}</div>
          <div>
            <h1 className="text-2xl font-bold text-emerald-950">{profile?.name || "Пользователь"}</h1>
            <p className="text-sm text-stone-500">{session.user.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <input value={profile?.name ?? ""} onChange={(e) => setProfile((p: any) => ({ ...p, name: e.target.value }))} placeholder="Имя" className="rounded-2xl border border-stone-200 bg-stone-50 px-3 py-2.5 outline-none" />
          <input type="date" value={profile?.birthDate ? new Date(profile.birthDate).toISOString().slice(0, 10) : ""} onChange={(e) => setProfile((p: any) => ({ ...p, birthDate: e.target.value }))} className="rounded-2xl border border-stone-200 bg-stone-50 px-3 py-2.5 outline-none" />
          <select value={profile?.cityId ?? ""} onChange={(e) => setProfile((p: any) => ({ ...p, cityId: e.target.value }))} className="rounded-2xl border border-stone-200 bg-stone-50 px-3 py-2.5 outline-none md:col-span-2">
            <option value="">Город</option>
            {cities.map((city) => (
              <option key={city.id} value={city.id}>
                {city.name}
              </option>
            ))}
          </select>
          <label className="inline-flex items-center gap-2 rounded-2xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm">
            <input type="checkbox" checked={Boolean(profile?.notificationsEvents)} onChange={(e) => setProfile((p: any) => ({ ...p, notificationsEvents: e.target.checked }))} />
            События
          </label>
          <label className="inline-flex items-center gap-2 rounded-2xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm">
            <input type="checkbox" checked={Boolean(profile?.notificationsNews)} onChange={(e) => setProfile((p: any) => ({ ...p, notificationsNews: e.target.checked }))} />
            Новости
          </label>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={async () => {
              const res = await fetch("/api/profile", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(profile)
              });
              if (res.ok) {
                setMessage("Профиль сохранен");
                if (profile?.cityId) localStorage.setItem(STORAGE_KEY, profile.cityId);
              } else {
                setMessage("Ошибка сохранения");
              }
            }}
            className="rounded-2xl bg-emerald-900 px-4 py-2.5 text-sm font-semibold text-white"
          >
            Сохранить
          </button>
          <button onClick={() => signOut({ callbackUrl: "/" })} className="inline-flex items-center gap-2 rounded-2xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-stone-600">
            <LogOut size={16} />
            Выйти
          </button>
          {session.user.role === "ADMIN" ? (
            <Link href="/admin" className="inline-flex items-center gap-2 rounded-2xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-stone-600">
              <Settings size={16} />
              Админ-панель
            </Link>
          ) : null}
        </div>
        {message ? <p className="mt-3 text-xs text-stone-500">{message}</p> : null}
      </div>
    </main>
  );
}
