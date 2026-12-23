// src/components/Analytics.tsx
// Componentes sin interfaz que miden acciones en la web (ver lib/analytics.ts).

"use client";

import { useEffect } from "react";
import { toItem, track, trackEcommerce } from "@/lib/analytics";
import { CONSENT_GRANTED_EVENT, hasAnalyticsConsent } from "@/lib/consent";
import type { Product } from "@/lib/products";

/** «Ver producto». Si aún no hay consentimiento, espera a que lo acepte en esta misma página. */
export function TrackProductView({ product }: { product: Pick<Product, "id" | "name" | "price" | "category"> }) {
  const { id, name, price, category } = product;

  useEffect(() => {
    const send = () => trackEcommerce("view_item", { value: Number(price), items: [toItem({ id, name, price, category })] });
    if (hasAnalyticsConsent()) {
      send();
      return;
    }
    window.addEventListener(CONSENT_GRANTED_EVENT, send, { once: true });
    return () => window.removeEventListener(CONSENT_GRANTED_EVENT, send);
  }, [id, name, price, category]);

  return null;
}

/** Mide los clics en cualquier enlace de WhatsApp de la web, con la página de origen. */
export function TrackWhatsApp() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.('a[href*="wa.me/"]');
      // Solo la página: el texto del mensaje no se envía a Google
      if (link) track("whatsapp_click", { origen: window.location.pathname });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
