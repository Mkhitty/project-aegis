"use client";

import { useEffect } from "react";

export default function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => console.debug("[sw] registered", reg))
        .catch((err) => console.warn("[sw] registration failed", err));
    }
  }, []);

  return null;
}
