
'use client';

import { useEffect, useRef, useState } from 'react';

let scriptPromise: Promise<void> | null = null;

function loadLeaflet(): Promise<void> {
  if (typeof window === 'undefined') return Promise.reject();
  const w = window as any;
  if (w.L && w.L.Map) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<void>((resolve, reject) => {
    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://static.neshan.org/sdk/leaflet/1.4.0/leaflet.css';
      document.head.appendChild(link);
    }
    const script = document.createElement('script');
    script.src = 'https://static.neshan.org/sdk/leaflet/1.4.0/leaflet.js';
    script.async = true;
    script.onload = () => setTimeout(resolve, 200);
    script.onerror = () => reject(new Error('Leaflet failed'));
    document.body.appendChild(script);
  });
  return scriptPromise;
}

type Props = {
  address: string | null;
  lat?: number;
  lng?: number;
  height?: number;
  interactive?: boolean;
};

const DEFAULT_LAT = 35.6892;
const DEFAULT_LNG = 51.3890;

export function Map({
  address,
  lat,
  lng,
  height = 200,
  interactive = false,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    let cancelled = false;

    async function init() {
      try {
        await loadLeaflet();
        if (cancelled || !containerRef.current) return;

        const L = (window as any).L;
        if (!L) throw new Error('Leaflet not loaded');

        // اگه قبلاً نقشه ساخته شده، پاک کن
        if (instanceRef.current) {
          try { instanceRef.current.remove(); } catch {}
          instanceRef.current = null;
        }

        const useLat = lat ?? DEFAULT_LAT;
        const useLng = lng ?? DEFAULT_LNG;

        const map = L.map(containerRef.current, {
          center: [useLat, useLng],
          zoom: lat && lng ? 15 : 12,
          zoomControl: false,
          attributionControl: false,
          dragging: interactive,
          scrollWheelZoom: false,
          doubleClickZoom: interactive,
          touchZoom: interactive,
          keyboard: false,
        });

        L.tileLayer(
          'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
          { maxZoom: 19 }
        ).addTo(map);

        const icon = L.divIcon({
          className: '',
          html: `
            <div style="
              width: 36px; height: 36px;
              border-radius: 50% 50% 50% 0;
              background: #E27442;
              transform: rotate(-45deg);
              box-shadow: 0 6px 20px rgba(226,116,66,0.55);
              border: 3px solid #FFFFFF;
              position: relative;
            ">
              <div style="
                position: absolute; inset: 0;
                display: flex; align-items: center; justify-content: center;
                transform: rotate(45deg); font-size: 14px;
              ">☕</div>
            </div>
          `,
          iconSize: [36, 36],
          iconAnchor: [18, 36],
        });

        L.marker([useLat, useLng], { icon }).addTo(map);

        setTimeout(() => {
          try { map.invalidateSize(); } catch {}
        }, 200);

        instanceRef.current = map;
        setLoading(false);
      } catch (e: any) {
        console.error('[map]', e);
        setError(e?.message || 'خطا در بارگذاری نقشه');
        setLoading(false);
      }
    }

    init();

    return () => {
      cancelled = true;
      if (instanceRef.current) {
        try { instanceRef.current.remove(); } catch {}
        instanceRef.current = null;
      }
    };
  }, [lat, lng, interactive]);

  return (
    <div
      className="relative overflow-hidden"
      style={{
        height,
        borderRadius: 20,
        background: 'var(--elevated)',
        border: '1px solid var(--border)',
      }}
    >
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />

      {loading && !error && (
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          style={{ background: 'var(--elevated)' }}
        >
          <div
            className="w-8 h-8 rounded-full animate-spin"
            style={{
              border: '2px solid var(--border)',
              borderTopColor: 'var(--accent)',
            }}
          />
        </div>
      )}

      {error && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-6 text-center"
          style={{ background: 'var(--elevated)' }}
        >
          <div className="text-[13px] font-semibold" style={{ color: 'var(--fg-2)' }}>
            نقشه در دسترس نیست
          </div>
        </div>
      )}
    </div>
  );
}
