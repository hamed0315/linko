
import { apiFetch } from "./client";

export interface Overview {
  total_views: number;
  today_views: number;
  week_views: number;
  month_views: number;
  unique_visitors: number;
  unique_sessions: number;
  today_visitors: number;
  bounce_rate: number;
  avg_session_secs: number;
}

export interface ChartPoint {
  date: string;
  views: number;
}

export interface TopPath {
  path: string;
  views: number;
}

export interface ReferrerStat {
  referrer: string;
  views: number;
}

export interface DeviceStat {
  device: string;
  views: number;
}

export interface RealtimeData {
  active_users: number;
  top_paths: TopPath[];
}

export function getOverview() {
  return apiFetch<Overview>("/admin/analytics/overview");
}

export function getChart(days = 14) {
  return apiFetch<ChartPoint[]>(`/admin/analytics/chart?days=${days}`);
}

export function getTopPaths(limit = 10) {
  return apiFetch<TopPath[]>(`/admin/analytics/top-paths?limit=${limit}`);
}

export function getTopReferrers() {
  return apiFetch<ReferrerStat[]>("/admin/analytics/top-referrers");
}

export function getDevices() {
  return apiFetch<DeviceStat[]>("/admin/analytics/devices");
}

export function getRealtime() {
  return apiFetch<RealtimeData>("/admin/analytics/realtime");
}
