
"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function Sheet({
  open,
  onClose,
  title,
  description,
  children,
  footer,
}: SheetProps) {
  const contentRef = useRef<HTMLDivElement>(null);

  // قفل اسکرول body وقتی بازه
  useEffect(() => {
    if (typeof document === "undefined") return;
    if (open) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [open]);

  // ESC key
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center"
      role="dialog"
      aria-modal="true"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 animate-backdrop"
        style={{ background: "rgba(0,0,0,0.65)", backdropFilter: "blur(4px)" }}
      />

      {/* Sheet content */}
      <div
        ref={contentRef}
        className="relative w-full sm:max-w-lg max-h-[90vh] flex flex-col animate-sheet rounded-t-3xl sm:rounded-3xl overflow-hidden"
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          boxShadow: "0 -20px 60px rgba(0,0,0,0.6)",
        }}
      >
        {/* Drag handle (mobile) */}
        <div className="sm:hidden pt-2.5 pb-1 flex justify-center">
          <div
            className="w-10 h-1 rounded-full"
            style={{ background: "var(--border)" }}
          />
        </div>

        {/* Header */}
        {(title || description) && (
          <div className="flex items-start gap-3 px-5 pt-3 pb-4">
            <div className="flex-1 min-w-0">
              {title && (
                <h2 className="text-lg font-bold leading-6">{title}</h2>
              )}
              {description && (
                <p
                  className="text-sm leading-6 mt-0.5"
                  style={{ color: "var(--fg-3)" }}
                >
                  {description}
                </p>
              )}
            </div>
            <button
              onClick={onClose}
              aria-label="بستن"
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors hover:bg-white/5"
              style={{ color: "var(--fg-3)" }}
            >
              <X size={16} strokeWidth={2.4} />
            </button>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 pb-5 space-y-4">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div
            className="px-5 py-4 flex gap-2"
            style={{ borderTop: "1px solid var(--border)" }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
