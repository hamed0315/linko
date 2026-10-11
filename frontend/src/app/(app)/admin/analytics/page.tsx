
"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Loader2,
  Eye,
  Users,
  TrendingUp,
  Activity,
  RefreshCw,
  Globe,
  Smartphone,
  Monitor,
  Tablet,
} from "lucide-react";
import {
  getOverview,
  getChart,
  getTopPaths,
  getTopReferrers,
  getDevices,
  getRealtime,
} from "@/lib/api/analytics";
import type {
  Overview,
  ChartPoint,
  TopPath,
  ReferrerStat,
  DeviceStat,
  RealtimeData,
} from "@/lib/api/analytics";

const formatNum = (n: number) => new Intl.NumberFormat("fa-IR").format(n);

const getDeviceIcon = (device: string) => {
  if (device === "mobile") return Smartphone;
  if (device === "tablet") return Tablet;
  return Monitor;
};

const getDeviceLabel = (device: string) => {
  if (device === "mobile") return "موبایل";
  if (device === "tablet") return "تبلت";
  if (device === "desktop") return "دسکتاپ";
  return device;
};

export default function AnalyticsPage() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [chart, setChart] = useState<ChartPoint[]>([]);
  const [topPaths, setTopPaths] = useState<TopPath[]>([]);
  const [referrers, setReferrers] = useState<ReferrerStat[]>([]);
  const [devices, setDevices] = useState<DeviceStat[]>([]);
  const [realtime, setRealtime] = useState<RealtimeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [ov, ch, tp, rf, dv, rt] = await Promise.all([
        getOverview(),
        getChart(14),
        getTopPaths(10),
        getTopReferrers(),
        getDevices(),
        getRealtime(),
      ]);
      setOverview(ov);
      setChart(ch || []);
      setTopPaths(tp || []);
      setReferrers(rf || []);
      setDevices(dv || []);
      setRealtime(rt);
    } catch (e: any) {
      setError(e.message || "خطا در بارگذاری");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    const timer = setInterval(() => {
      getRealtime().then(setRealtime).catch(() => {});
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const maxViews = Math.max(...chart.map((c) => c.views), 1);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div dir="rtl" className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold mb-1">آمار بازدید</h1>
          <p className="text-sm text-muted-foreground">
            داده‌های واقعی از بازدیدکنندگان سایت
          </p>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border hover:bg-muted transition text-sm"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          بروزرسانی
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Realtime Banner */}
      {realtime && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative p-5 rounded-2xl border-2 border-[#10B981]/30 bg-[#10B981]/5 overflow-hidden"
        >
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <motion.span
                animate={{ scale: [1, 1.3, 1], opacity: [1, 0.4, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-2.5 h-2.5 rounded-full bg-[#10B981]"
              />
              <span className="text-sm font-bold text-[#10B981]">زنده</span>
            </div>
            <div className="text-sm">
              <span className="text-2xl font-black text-[#10B981] mr-2">
                {formatNum(realtime.active_users)}
              </span>
              <span className="text-muted-foreground">
                کاربر در ۵ دقیقه گذشته
              </span>
            </div>
            {realtime.top_paths && realtime.top_paths.length > 0 && (
              <div className="text-xs text-muted-foreground">
                فعال‌ترین صفحه:{" "}
                <span className="font-mono text-foreground">
                  {realtime.top_paths[0].path}
                </span>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Overview Cards */}
      {overview && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: Eye,
              label: "بازدید امروز",
              value: overview.today_views,
              color: "#10B981",
            },
            {
              icon: Users,
              label: "کاربر یکتا",
              value: overview.unique_visitors,
              color: "#3B82F6",
            },
            {
              icon: TrendingUp,
              label: "بازدید این هفته",
              value: overview.week_views,
              color: "#8B5CF6",
            },
            {
              icon: Activity,
              label: "بازدید این ماه",
              value: overview.month_views,
              color: "#F97316",
            },
          ].map((stat) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative p-5 rounded-2xl border border-border bg-card overflow-hidden"
            >
              <div
                className="absolute top-0 right-0 left-0 h-[3px]"
                style={{
                  background: `linear-gradient(90deg, transparent, ${stat.color}, transparent)`,
                }}
              />
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-muted-foreground">
                    {stat.label}
                  </div>
                  <div className="mt-2 text-2xl font-black tabular-nums">
                    {formatNum(stat.value)}
                  </div>
                </div>
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: `${stat.color}15` }}
                >
                  <stat.icon
                    className="w-5 h-5"
                    style={{ color: stat.color }}
                  />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Chart */}
      <div className="p-6 rounded-2xl border border-border bg-card">
        <h3 className="text-sm font-bold mb-6">بازدید ۱۴ روز اخیر</h3>
        {chart.length === 0 ? (
          <div className="text-center py-10 text-sm text-muted-foreground">
            داده‌ای موجود نیست
          </div>
        ) : (
          <div className="flex items-end gap-1.5 h-48">
            {chart.map((point, i) => (
              <div
                key={point.date}
                className="flex-1 flex flex-col items-center gap-2 group"
              >
                <div className="text-[10px] text-muted-foreground opacity-0 group-hover:opacity-100 transition">
                  {formatNum(point.views)}
                </div>
                <motion.div
                  initial={{ height: 0 }}
                  animate={{
                    height: `${(point.views / maxViews) * 100}%`,
                  }}
                  transition={{ delay: i * 0.03, duration: 0.4 }}
                  className="w-full bg-gradient-to-t from-[#10B981] to-[#10B981]/40 rounded-t-md min-h-[2px]"
                  style={{
                    minHeight: point.views > 0 ? "8px" : "2px",
                  }}
                />
                <div className="text-[9px] text-muted-foreground font-mono">
                  {point.date.slice(5)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Top Paths + Referrers */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl border border-border bg-card">
          <h3 className="text-sm font-bold mb-5 flex items-center gap-2">
            <Eye className="w-4 h-4 text-[#10B981]" />
            پربازدیدترین صفحات (۳۰ روز)
          </h3>
          {topPaths.length === 0 ? (
            <div className="text-center py-8 text-sm text-muted-foreground">
              داده‌ای موجود نیست
            </div>
          ) : (
            <div className="space-y-3">
              {topPaths.map((p, i) => (
                <div
                  key={p.path}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-[#10B981]/10 flex items-center justify-center shrink-0 text-[#10B981] font-black text-xs">
                      {i + 1}
                    </div>
                    <span className="text-sm font-mono truncate">
                      {p.path}
                    </span>
                  </div>
                  <span className="text-sm font-bold tabular-nums shrink-0">
                    {formatNum(p.views)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 rounded-2xl border border-border bg-card">
          <h3 className="text-sm font-bold mb-5 flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#10B981]" />
            منابع ترافیک (۳۰ روز)
          </h3>
          {referrers.length === 0 ? (
            <div className="text-center py-8 text-sm text-muted-foreground">
              داده‌ای موجود نیست
            </div>
          ) : (
            <div className="space-y-3">
              {referrers.map((r) => (
                <div
                  key={r.referrer}
                  className="flex items-center justify-between gap-3"
                >
                  <span className="text-sm truncate flex-1">
                    {r.referrer === "direct"
                      ? "ورود مستقیم"
                      : r.referrer}
                  </span>
                  <span className="text-sm font-bold tabular-nums shrink-0">
                    {formatNum(r.views)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Devices */}
      <div className="p-6 rounded-2xl border border-border bg-card">
        <h3 className="text-sm font-bold mb-5">دستگاه‌ها (۳۰ روز)</h3>
        {devices.length === 0 ? (
          <div className="text-center py-8 text-sm text-muted-foreground">
            داده‌ای موجود نیست
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4">
            {devices.map((d) => {
              const Icon = getDeviceIcon(d.device);
              const total = devices.reduce((s, x) => s + x.views, 0);
              const pct = total > 0 ? (d.views / total) * 100 : 0;
              return (
                <div
                  key={d.device}
                  className="p-4 rounded-xl border border-border"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Icon className="w-4 h-4 text-[#10B981]" />
                    <span className="text-xs text-muted-foreground">
                      {getDeviceLabel(d.device)}
                    </span>
                  </div>
                  <div className="text-xl font-black tabular-nums">
                    {formatNum(d.views)}
                  </div>
                  <div className="text-[10px] text-muted-foreground mt-1">
                    {pct.toFixed(1)}٪
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
