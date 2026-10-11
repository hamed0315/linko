
"use client";

import { useEffect, useState } from "react";

interface IconItem {
  id: string;
  name: string;
}

interface IconGroup {
  slug: string;
  name: string;
  folder: string;
  icons: IconItem[];
}

interface Manifest {
  version: number;
  groups: IconGroup[];
}

interface Props {
  value: string;
  onChange: (url: string) => void;
  onClose: () => void;
}

export function IconPicker({ value, onChange, onClose }: Props) {
  const [manifest, setManifest] = useState<Manifest | null>(null);
  const [activeGroup, setActiveGroup] = useState<string | null>(null);

  useEffect(() => {
    fetch("/icons/categories/manifest.json?v=3", { cache: "no-cache" })
      .then((r) => r.json())
      .then((data) => {
        setManifest(data);
        setActiveGroup("all");
      })
      .catch(() => {});
  }, []);

  function pickIcon(group: IconGroup, iconId: string) {
    onChange(`/icons/categories/${group.folder}/${iconId}.png`);
    onClose();
  }

  if (!manifest) {
    return (
      <div className="p-8 text-center text-sm" style={{ color: "var(--fg-3)" }}>
        در حال بارگذاری...
      </div>
    );
  }

  const group = manifest.groups.find((g) => g.slug === activeGroup);

  const allIcons =
    activeGroup === "all"
      ? manifest.groups.flatMap((g) =>
          g.icons.map((icon) => ({ ...icon, group: g }))
        )
      : [];

  return (
    <div className="space-y-3">
      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto pb-1 -mx-1 px-1">
        <button
          onClick={() => setActiveGroup("all")}
          className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
            activeGroup === "all"
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:bg-muted/80"
          }`}
          style={
            activeGroup === "all"
              ? { background: "#10b981", color: "#0A0908" }
              : {}
          }
        >
          همه
        </button>
        {manifest.groups.map((g) => (
          <button
            key={g.slug}
            onClick={() => setActiveGroup(g.slug)}
            className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeGroup === g.slug
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
            style={
              activeGroup === g.slug
                ? { background: "#10b981", color: "#0A0908" }
                : {}
            }
          >
            {g.name}
          </button>
        ))}
      </div>

      {/* Icon Grid */}
      {activeGroup === "all" ? (
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 max-h-[320px] overflow-y-auto p-1">
          {allIcons.map((icon) => {
            const url = `/icons/categories/${icon.group.folder}/${icon.id}.png`;
            const isSelected = value === url;
            return (
              <button
                key={`${icon.group.slug}-${icon.id}`}
                onClick={() => pickIcon(icon.group, icon.id)}
                className={`aspect-square rounded-xl border-2 p-2 flex items-center justify-center transition-all ${
                  isSelected
                    ? "border-primary bg-primary/10"
                    : "border-border hover:border-primary/50 hover:bg-muted/50"
                }`}
                style={isSelected ? { borderColor: "#10b981" } : {}}
                title={`${icon.name} (${icon.group.name})`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={icon.name}
                  className="w-10 h-10 object-contain"
                  loading="lazy"
                />
              </button>
            );
          })}
        </div>
      ) : group ? (
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 max-h-[320px] overflow-y-auto p-1">
          {group.icons.map((icon) => {
            const url = `/icons/categories/${group.folder}/${icon.id}.png`;
            const isSelected = value === url;
            return (
              <button
                key={icon.id}
                onClick={() => pickIcon(group, icon.id)}
                className={`aspect-square rounded-xl border-2 p-2 flex items-center justify-center transition-all ${
                  isSelected
                    ? "border-primary bg-primary/10"
                    : "border-border hover:border-primary/50 hover:bg-muted/50"
                }`}
                style={isSelected ? { borderColor: "#10b981" } : {}}
                title={icon.name}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={icon.name}
                  className="w-10 h-10 object-contain"
                  loading="lazy"
                />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
