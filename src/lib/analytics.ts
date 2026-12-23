// src/lib/analytics.ts
// Eventos para Google Analytics, a través del dataLayer de Tag Manager. Solo llegan a Google si el
// visitante aceptó las cookies: lo exige la etiqueta en Tag Manager. Sin datos personales.

import type { Product } from "@/lib/products";

export type AnalyticsItem = {
  item_id: string;
  item_name: string;
  price: number;
  quantity: number;
  item_category?: string;
  item_variant?: string;
};

type ItemSource = Pick<Product, "id" | "name" | "price"> & { category?: string | null };

export function toItem(product: ItemSource, quantity = 1, variant?: string): AnalyticsItem {
  return {
    item_id: String(product.id),
    item_name: product.name,
    price: Number(product.price),
    quantity,
    ...(product.category ? { item_category: product.category } : {}),
    ...(variant ? { item_variant: variant } : {}),
  };
}

/** Envía un evento al dataLayer. Medir nunca debe romper la web: los errores se ignoran. */
export function track(event: string, params: Record<string, unknown> = {}) {
  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event, ...params });
  } catch {
    /* noop */
  }
}

/** Evento de comercio electrónico (view_item, add_to_cart, begin_checkout, purchase). */
export function trackEcommerce(event: string, ecommerce: { value: number; items: AnalyticsItem[] } & Record<string, unknown>) {
  try {
    window.dataLayer = window.dataLayer || [];
    // Vacía el ecommerce anterior para que Tag Manager no mezcle datos de dos eventos
    window.dataLayer.push({ ecommerce: null });
    window.dataLayer.push({
      event,
      ecommerce: { currency: "EUR", ...ecommerce, value: Math.round(ecommerce.value * 100) / 100 },
    });
  } catch {
    /* noop */
  }
}
