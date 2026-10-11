
"use client";

import { useEffect, useState } from "react";

export default function DebugPage() {
  const [info, setInfo] = useState<any>({});
  const [env, setEnv] = useState<any>({});

  useEffect(() => {
    function read() {
      let access: any = null, refresh: any = null, user: any = null, tenant: any = null;
      try {
        access = localStorage.getItem("access_token");
        refresh = localStorage.getItem("refresh_token");
        user = localStorage.getItem("auth_user");
        tenant = localStorage.getItem("tenant");
      } catch (e: any) {
        alert("localStorage error: " + e.message);
      }

      setInfo({
        hasAccess: !!access,
        accessPrefix: access?.slice(0, 25),
        hasRefresh: !!refresh,
        refreshPrefix: refresh?.slice(0, 25),
        hasUser: !!user,
        userPrefix: user?.slice(0, 50),
        hasTenant: !!tenant,
        allKeys: Object.keys(localStorage).join(", "),
      });

      setEnv({
        standalone: window.matchMedia("(display-mode: standalone)").matches,
        pathname: window.location.pathname,
        origin: window.location.origin,
        ua: navigator.userAgent.slice(0, 80),
      });
    }

    read();
    const t = setInterval(read, 1000);
    return () => clearInterval(t);
  }, []);

  async function testMe() {
    const access = localStorage.getItem("access_token");
    try {
      const r = await fetch("/api/v1/auth/me/me", {
        headers: access ? { Authorization: "Bearer " + access } : {},
      });
      const txt = await r.text();
      alert("STATUS: " + r.status + "\n\n" + txt.slice(0, 300));
    } catch (e: any) {
      alert("ERROR: " + e.message);
    }
  }

  function clearAll() {
    localStorage.clear();
    alert("پاک شد. reload...");
    location.href = "/login";
  }

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4" dir="ltr">
      <h1 className="text-2xl font-bold">🐛 Debug Session</h1>

      <div className="rounded-2xl p-4 font-mono text-[11px] space-y-1"
        style={{ background: "#151210", border: "1px solid rgba(255,255,255,0.1)", color: "#F5F1EC" }}>
        <div className="font-bold text-green-500 mb-2">=== ENV ===</div>
        {Object.entries(env).map(([k, v]) => (
          <div key={k}>{k}: <span className="text-yellow-400">{String(v)}</span></div>
        ))}
      </div>

      <div className="rounded-2xl p-4 font-mono text-[11px] space-y-1"
        style={{ background: "#151210", border: "1px solid rgba(255,255,255,0.1)", color: "#F5F1EC" }}>
        <div className="font-bold text-green-500 mb-2">=== LOCALSTORAGE ===</div>
        {Object.entries(info).map(([k, v]) => (
          <div key={k}>{k}: <span className="text-yellow-400">{String(v)}</span></div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button onClick={() => fetch('/api/v1/subscription/plans').then(r => r.json().then(d => alert("PLANS: " + JSON.stringify(d).slice(0,400))))}
          className="py-3 rounded-xl font-bold text-sm" style={{background:"#10b981", color:"#0A0908"}}>
          تست /plans
        </button>
        <button onClick={() => fetch('/api/v1/subscription/payment-info').then(r => r.json().then(d => alert("INFO: " + JSON.stringify(d).slice(0,400))))}
          className="py-3 rounded-xl font-bold text-sm" style={{background:"#f59e0b", color:"#fff"}}>
          تست /payment-info
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <a href="/register" className="py-3 rounded-xl text-center font-bold text-sm" style={{background:"#3b82f6", color:"#fff"}}>register</a>
        <a href="/businesses/new" className="py-3 rounded-xl text-center font-bold text-sm" style={{background:"#8b5cf6", color:"#fff"}}>new biz</a>
        <a href="/pending" className="py-3 rounded-xl text-center font-bold text-sm" style={{background:"#f59e0b", color:"#fff"}}>pending</a>
      </div>

      <button onClick={testMe}
        className="w-full py-3 rounded-xl font-bold"
        style={{ background: "#10b981", color: "#0A0908" }}>
        تست /me API
      </button>

      <button onClick={clearAll}
        className="w-full py-3 rounded-xl font-bold"
        style={{ background: "#ef4444", color: "#fff" }}>
        پاک کردن localStorage
      </button>
    </div>
  );
}
