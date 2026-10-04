
"use client";

import { useTheme } from "next-themes";
import { useEffect, useState, useRef } from "react";
import { Moon, Sun, Monitor, Check } from "lucide-react";
import { cn } from "@/lib/utils";

const options = [
  { value: "light", label: "روز", icon: Sun },
  { value: "dark", label: "شب", icon: Moon },
  { value: "system", label: "سیستم", icon: Monitor },
];

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  if (!mounted) {
    return <div className="w-10 h-10" />;
  }

  const current = options.find((o) => o.value === theme) ?? options[2];
  const Icon = current.icon;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="h-10 w-10 rounded-lg border border-border bg-background hover:bg-muted flex items-center justify-center transition-colors"
        aria-label="تغییر تم"
      >
        <Icon className="w-4 h-4" />
      </button>

      {open && (
        <div className="absolute top-12 left-0 z-50 w-36 rounded-lg border border-border bg-card shadow-lg p-1 animate-fade-in">
          {options.map((opt) => {
            const OptIcon = opt.icon;
            const active = theme === opt.value;
            return (
              <button
                key={opt.value}
                onClick={() => {
                  setTheme(opt.value);
                  setOpen(false);
                }}
                className={cn(
                  "w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm hover:bg-muted transition-colors",
                  active && "text-primary"
                )}
              >
                <OptIcon className="w-4 h-4" />
                <span className="flex-1 text-right">{opt.label}</span>
                {active && <Check className="w-3.5 h-3.5" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
