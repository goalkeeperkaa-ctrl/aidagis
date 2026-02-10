"use client";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`flex items-center gap-2 ${compact ? "justify-center" : ""}`}>
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-900 font-serif text-lg font-bold text-orange-50 shadow-sm">AG</div>
      {!compact ? <span className="text-xl font-semibold tracking-tight text-emerald-950">aidagis</span> : null}
    </div>
  );
}
