
"use client";

import { useEffect, useState } from "react";

export function useIsTWA() {
  const [isTWA, setIsTWA] = useState<boolean | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const standalone = window.matchMedia("(display-mode: standalone)").matches;
    const iosStandalone = (window.navigator as any).standalone === true;
    const twaReferrer = (document.referrer || "").startsWith("android-app://");

    setIsTWA(standalone || iosStandalone || twaReferrer);
  }, []);

  return isTWA;
}
