"use client";

import { useEffect } from "react";

export function PWARegister() {
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      (window as any).workbox === undefined
    ) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => console.log("PWA Service Worker enregistré avec succès:", reg.scope))
        .catch((err) => console.error("Erreur d'enregistrement PWA Service Worker:", err));
    }
  }, []);

  return null;
}
