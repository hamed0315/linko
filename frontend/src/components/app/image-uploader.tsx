
"use client";

import { useRef, useState } from "react";
import { Loader2, ImagePlus, X } from "lucide-react";
import { uploadImage, type UploadKind } from "@/lib/api/upload";

interface Props {
  value: string;
  onChange: (url: string) => void;
  kind?: UploadKind;
  label?: string;
  aspect?: "square" | "wide";
}

export function ImageUploader({
  value,
  onChange,
  kind = "item",
  label = "عکس",
  aspect = "square",
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const aspectClass = aspect === "wide" ? "aspect-[16/9]" : "aspect-square";

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError("");

    if (file.size > 5 * 1024 * 1024) {
      setError("حجم عکس حداکثر ۵ مگابایت");
      return;
    }

    setBusy(true);
    try {
      const res = await uploadImage(file, kind);
      onChange(res.url);
    } catch (err: any) {
      setError(err?.message || "آپلود ناموفق بود");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium">{label}</label>

      {value ? (
        <div className={`relative w-full ${aspectClass} rounded-xl overflow-hidden border border-border bg-muted`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt={label}
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="حذف عکس"
            className="absolute top-2 right-2 w-8 h-8 rounded-lg bg-black/60 text-white flex items-center justify-center backdrop-blur-sm hover:bg-black/80"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className={`w-full ${aspectClass} rounded-xl border-2 border-dashed border-border bg-muted/30 hover:bg-muted/50 transition-colors flex flex-col items-center justify-center gap-2 text-muted-foreground disabled:opacity-50`}
        >
          {busy ? (
            <>
              <Loader2 className="w-6 h-6 animate-spin" />
              <span className="text-xs">در حال آپلود...</span>
            </>
          ) : (
            <>
              <ImagePlus className="w-6 h-6" />
              <span className="text-xs">انتخاب عکس</span>
            </>
          )}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={pick}
        className="hidden"
      />

      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
