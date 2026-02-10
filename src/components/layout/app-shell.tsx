"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calendar, Heart, Home, LogOut, Map, Settings, User } from "lucide-react";
import { Logo } from "@/components/layout/logo";

type Tab = {
  id: string;
  href: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
};

const tabs: Tab[] = [
  { id: "home", href: "/", label: "Афиша", icon: Home },
  { id: "map", href: "/map", label: "Карта", icon: Map },
  { id: "calendar", href: "/calendar", label: "Календарь", icon: Calendar },
  { id: "favorites", href: "/favorites", label: "Избранное", icon: Heart },
  { id: "profile", href: "/profile", label: "Профиль", icon: User }
];

const desktopTabs = [
  { href: "/", label: "Афиша", icon: Home },
  { href: "/map", label: "Карта событий", icon: Map },
  { href: "/favorites", label: "Избранное", icon: Heart },
  { href: "/profile", label: "Мой профиль", icon: User }
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname.startsWith(href);
}

function titleByPath(pathname: string) {
  if (pathname.startsWith("/map")) return "Карта города";
  if (pathname.startsWith("/favorites")) return "Избранное";
  if (pathname.startsWith("/profile")) return "Профиль";
  if (pathname.startsWith("/calendar")) return "Календарь событий";
  if (pathname.startsWith("/search")) return "Поиск";
  if (pathname.startsWith("/admin")) return "Админ-панель";
  return "Афиша событий";
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-stone-50 text-stone-800 md:flex">
      <aside className="sticky top-0 hidden h-screen w-72 flex-col border-r border-stone-200 bg-white p-6 shadow-sm md:flex">
        <div className="mb-10 pl-1">
          <Logo />
        </div>

        <nav className="flex-1 space-y-2">
          {desktopTabs.map((tab) => {
            const Icon = tab.icon;
            const active = isActive(pathname, tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex items-center gap-4 rounded-2xl px-4 py-3.5 transition ${
                  active ? "bg-emerald-900 text-white shadow-lg shadow-emerald-900/20" : "text-stone-500 hover:bg-stone-50 hover:text-emerald-900"
                }`}
              >
                <Icon size={21} className={active ? "text-orange-300" : ""} />
                <span className="font-medium">{tab.label}</span>
                {active ? <span className="ml-auto h-1.5 w-1.5 rounded-full bg-orange-400" /> : null}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-stone-100 pt-4">
          <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-stone-500 transition hover:bg-stone-50 hover:text-emerald-900">
            <Settings size={18} />
            <span className="text-sm font-medium">Настройки</span>
          </button>
          <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-stone-500 transition hover:bg-red-50 hover:text-red-600">
            <LogOut size={18} />
            <span className="text-sm font-medium">Выйти</span>
          </button>
        </div>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-stone-100 bg-stone-50/95 px-6 pb-4 pt-11 backdrop-blur md:px-8 md:py-5">
          <div className="flex items-center justify-between">
            <div className="md:hidden">
              <Logo />
            </div>
            <h1 className="hidden text-2xl font-bold text-emerald-950 md:block">{titleByPath(pathname)}</h1>
            <div className="h-10 w-10 overflow-hidden rounded-full border-2 border-white bg-stone-200 shadow-sm">
              <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-stone-500">AG</div>
            </div>
          </div>
        </header>

        <main className="flex-1 pb-28 md:pb-6 md:px-8 md:pt-6">{children}</main>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-stone-200 bg-white px-6 pb-6 pt-3 shadow-lg md:hidden">
        <ul className="grid grid-cols-5 items-center gap-1">
          {tabs.map((tab) => {
            const active = isActive(pathname, tab.href);
            const Icon = tab.icon;

            return (
              <li key={tab.id}>
                <Link href={tab.href} className={`flex flex-col items-center gap-1 rounded-xl py-1.5 ${active ? "text-emerald-900" : "text-stone-400"}`}>
                  <Icon size={22} className={active ? "stroke-[2.5]" : "stroke-[2]"} />
                  <span className="text-[10px] font-medium">{tab.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
