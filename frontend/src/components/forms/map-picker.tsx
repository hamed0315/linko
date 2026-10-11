
"use client";

import { useEffect, useRef, useState } from "react";
import { Navigation } from "lucide-react";

const NESHAN_KEY = process.env.NEXT_PUBLIC_NESHAN_KEY || "";
let scriptPromise: Promise<void> | null = null;

function loadLeaflet(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject();
  const w = window as any;
  if (w.L && w.L.Map) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<void>((resolve, reject) => {
    if (!document.getElementById("leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css";
      link.rel = "stylesheet";
      link.href = "https://static.neshan.org/sdk/leaflet/1.4.0/leaflet.css";
      document.head.appendChild(link);
    }
    const script = document.createElement("script");
    script.src = "https://static.neshan.org/sdk/leaflet/1.4.0/leaflet.js";
    script.async = true;
    script.onload = () => setTimeout(resolve, 200);
    script.onerror = () => reject(new Error("Neshan SDK failed"));
    document.body.appendChild(script);
  });
  return scriptPromise;
}

const DEFAULT_LAT = 35.6892;
const DEFAULT_LNG = 51.389;

export function MapPicker({
  lat,
  lng,
  onChange,
  onAddress,
  height = 280,
}: {
  lat: number | null;
  lng: number | null;
  onChange: (lat: number, lng: number) => void;
  onAddress?: (address: string) => void;
  height?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!NESHAN_KEY) {
      setError("کلید نقشه تنظیم نشده");
      return;
    }
    loadLeaflet()
      .then(() => setReady(true))
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    if (!ready || !containerRef.current || mapRef.current) return;
    const L = (window as any).L;
    if (!L) return;

    const sLat = lat ?? DEFAULT_LAT;
    const sLng = lng ?? DEFAULT_LNG;

    try {
      const map = L.map(containerRef.current, {
        center: [sLat, sLng],
        zoom: lat && lng ? 16 : 12,
        zoomControl: true,
      });

      // OpenStreetMap tiles (رایگان، بدون key)
      L.tileLayer(
        'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        { maxZoom: 19, attribution: '© OpenStreetMap' }
      ).addTo(map);

      const marker = L.marker([sLat, sLng], { draggable: true }).addTo(map);

      marker.on("dragend", (e: any) => {
        const p = e.target.getLatLng();
        onChange(p.lat, p.lng);
        reverseGeocode(p.lat, p.lng);
      });
      map.on("click", (e: any) => {
        const { lat: la, lng: ln } = e.latlng;
        marker.setLatLng([la, ln]);
        onChange(la, ln);
        reverseGeocode(la, ln);
      });

      mapRef.current = map;
      markerRef.current = marker;
    } catch (err: any) {
      setError(err?.message || "خطا در نقشه");
    }

    return () => {
      if (mapRef.current) {
        try { mapRef.current.remove(); } catch {}
        mapRef.current = null;
        markerRef.current = null;
      }
    };
  }, [ready]);

  useEffect(() => {
    if (!markerRef.current || lat == null || lng == null) return;
    markerRef.current.setLatLng([lat, lng]);
  }, [lat, lng]);

  async function reverseGeocode(la: number, ln: number) {
    console.log('[reverseGeocode] start', la, ln, 'hasCallback:', !!onAddress);
    if (!onAddress) return;
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${la}&lon=${ln}&accept-language=fa&zoom=18`;
      console.log('[reverseGeocode] fetching', url);
      const res = await fetch(url);
      console.log('[reverseGeocode] status:', res.status, res.ok);
      if (!res.ok) return;
      const data = await res.json();
      console.log('[reverseGeocode] data:', data);
      const a = data.address || {};
      const parts = [
        a.state,
        a.city || a.town || a.village,
        a.suburb || a.neighbourhood,
        a.road,
        a.house_number,
      ].filter(Boolean);
      const text = parts.length > 0 ? parts.join("، ") : data.display_name;
      console.log('[reverseGeocode] text:', text);
      if (text) onAddress(text);
    } catch (err) {
      console.error('[reverseGeocode] error:', err);
    }
  }

  function locate() {
    if (!navigator.geolocation) {
      alert("مرورگر از موقعیت‌یابی پشتیبانی نمی‌کند");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        onChange(latitude, longitude);
        mapRef.current?.flyTo([latitude, longitude], 16, { duration: 0.8 });
        markerRef.current?.setLatLng([latitude, longitude]);
        reverseGeocode(latitude, longitude);
      },
      (err) => {
        const msgs: Record<number, string> = {
          1: "دسترسی به موقعیت را در تنظیمات مرورگر فعال کنید",
          2: "موقعیت در دسترس نیست. GPS و اینترنت را چک کنید",
          3: "زمان دریافت موقعیت تمام شد. دوباره تلاش کنید",
        };
        alert(msgs[err.code] || "خطا در دریافت موقعیت: " + err.message);
      },
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 60000 }
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl p-4 text-center text-sm"
        style={{
          background: "color-mix(in srgb, #ef4444 10%, transparent)",
          border: "1px solid color-mix(in srgb, #ef4444 25%, transparent)",
          color: "#ef4444",
        }}>
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div
        ref={containerRef}
        className="rounded-2xl overflow-hidden relative z-0"
        style={{
          height,
          background: "var(--elevated)",
          border: "1px solid var(--border)",
        }}
      >
        {!ready && (
          <div className="absolute inset-0 flex items-center justify-center text-sm z-10"
            style={{ color: "var(--fg-3)", background: "var(--elevated)" }}>
            در حال بارگذاری...
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={locate}
          className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-[13px] font-bold"
          style={{
            background: "var(--elevated)",
            border: "1px solid var(--border)",
            color: "var(--fg)",
          }}
        >
          <Navigation size={14} strokeWidth={2.4} />
          موقعیت من
        </button>

        {lat != null && lng != null && (
          <div className="flex-1 text-[11px] text-center py-2.5 rounded-xl"
            style={{
              background: "color-mix(in srgb, #10b981 10%, transparent)",
              color: "#10b981",
              border: "1px solid color-mix(in srgb, #10b981 25%, transparent)",
              fontFamily: "monospace",
            }}
            dir="ltr">
            {lat.toFixed(4)}, {lng.toFixed(4)}
          </div>
        )}
      </div>
    </div>
  );
}
