
"use client";

import Image from "next/image";
import { Plus } from "lucide-react";
import { Rating } from "../ui/rating";
import { Badge } from "../ui/badge";
import { TapScale } from "../motion";

export type FoodItem = {
  id: string;
  name: string;
  slug?: string;
  description: string | null;
  price: number;
  image_url: string | null;
  tags: string[];
};

type Props = {
  item: FoodItem;
  onOpen: (item: FoodItem) => void;
  priority?: boolean;
  rating?: number;
  ratingCount?: number;
};

function fa(n: number | string) {
  return Number(n).toLocaleString("fa-IR");
}

export function FoodCard({
  item,
  onOpen,
  priority,
  rating = 4.7,
  ratingCount = 320,
}: Props) {
  const isPopular = item.tags?.includes("popular");
  const isNew = item.tags?.includes("new");

  return (
    <TapScale scale={0.98}>
      <button
        onClick={() => onOpen(item)}
        className="relative w-full rounded-3xl overflow-hidden text-right"
        style={{
          background: "var(--color-surface)",
          border: "1px solid var(--color-border)",
          height: "260px",
        }}
      >
        {item.image_url ? (
          <Image
            src={item.image_url}
            alt={item.name}
            fill
            sizes="(max-width: 640px) 100vw, 500px"
            className="object-cover"
            priority={priority}
            quality={85}
            unoptimized
          />
        ) : (
          <div
            className="absolute inset-0"
            style={{ background: "var(--color-surface-elevated)" }}
          />
        )}

        <div className="gradient-bottom-strong absolute inset-0" />

        <div className="absolute top-4 right-4 flex gap-2">
          {isPopular && <Badge variant="accent">محبوب</Badge>}
          {isNew && <Badge variant="soft">جدید</Badge>}
        </div>

        <div
          className="absolute top-4 left-4 px-2.5 py-1 rounded-full"
          style={{
            background: "rgba(0,0,0,0.55)",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <Rating value={rating} count={ratingCount} light />
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-5 flex items-end justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3
              className="text-xl font-bold mb-1.5 line-clamp-1"
              style={{ color: "#FFFFFF", letterSpacing: "-0.01em" }}
            >
              {item.name}
            </h3>
            <div className="flex items-baseline gap-1">
              {item.price > 0 ? (
                <>
                  <span className="text-lg font-bold num" style={{ color: "#FFFFFF" }}>
                    {fa(item.price)}
                  </span>
                  <span className="text-[11px]" style={{ color: "rgba(255,255,255,0.65)" }}>
                    تومان
                  </span>
                </>
              ) : (
                <span className="text-lg font-bold" style={{ color: "rgba(255,255,255,0.5)" }}>
                  —
                </span>
              )}
            </div>
          </div>

          <div
            className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0"
            style={{
              background: "var(--color-accent)",
              boxShadow: "0 8px 24px rgba(226,116,66,0.4)",
            }}
          >
            <Plus size={22} strokeWidth={2.6} color="#FFFFFF" />
          </div>
        </div>
      </button>
    </TapScale>
  );
}
