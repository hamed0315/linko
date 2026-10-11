
"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import useSWR from "swr";
import { ChevronDown, Store, Check, Plus } from "lucide-react";
import * as businessApi from "@/lib/api/business";

export function BusinessSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const { data: businesses } = useSWR("my-businesses", () =>
    businessApi.listMyBusinesses()
  );

  const match = pathname?.match(/^\/b\/([^/]+)/);
  const activeId = match?.[1];
  const active = businesses?.find((b) => b.id === activeId);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  function pick(id: string) {
    setOpen(false);
    router.push(`/b/${id}/dashboard`);
  }

  const label = active ? active.name : "کافه من";

  return (
    <div className="relative min-w-0" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl transition-colors hover:bg-white/5 max-w-[180px] min-w-0"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        {active ? (
          <span className="text-lg shrink-0">{active.type_icon}</span>
        ) : (
          <Store size={16} strokeWidth={2.2} style={{ color: "var(--fg-3)" }} className="shrink-0" />
        )}
        <span className="font-bold text-sm truncate">{label}</span>
        <ChevronDown
          size={14}
          strokeWidth={2.4}
          className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
          style={{ color: "var(--fg-3)" }}
        />
      </button>

      {open && (
        <div
          className="absolute top-full mt-2 right-0 w-72 rounded-2xl p-1.5 z-50 animate-in"
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            boxShadow: "0 24px 60px -20px rgba(0,0,0,0.8)",
          }}
          role="menu"
        >
          <div
            className="px-3 py-2 text-[10.5px] font-bold uppercase tracking-wider"
            style={{ color: "var(--fg-3)" }}
          >
            کسب‌وکارها
          </div>

          <div className="max-h-72 overflow-y-auto">
            {businesses?.map((b) => (
              <button
                key={b.id}
                onClick={() => pick(b.id)}
                role="menuitem"
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors hover:bg-white/5 text-right"
              >
                <span className="text-lg shrink-0">{b.type_icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-[13.5px] font-bold truncate">{b.name}</div>
                  <div className="text-[10.5px] truncate" style={{ color: "var(--fg-3)" }}>
                    {b.type_name} · /m/{b.slug}
                  </div>
                </div>
                {b.id === activeId && (
                  <Check size={15} strokeWidth={2.6} style={{ color: "#10b981", flexShrink: 0 }} />
                )}
              </button>
            ))}
          </div>

          <div className="mt-1 pt-1" style={{ borderTop: "1px solid var(--border)" }}>
            <button
              onClick={() => {
                setOpen(false);
                router.push("/businesses/new");
              }}
              role="menuitem"
              className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl transition-colors hover:bg-white/5 text-right"
              style={{ color: "#10b981" }}
            >
              <Plus size={14} strokeWidth={2.4} />
              <span className="text-[13px] font-bold">کسب‌وکار جدید</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
