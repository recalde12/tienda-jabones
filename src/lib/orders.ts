// src/lib/orders.ts
// Guardado de pedidos EN EL SERVIDOR. Los datos del pedido viajan en los metadatos del pago de
// Stripe, así el pedido se puede guardar siempre que el pago se confirme: lo intenta la página de pago
// (/api/checkout/complete) y, si el cliente cerró la pestaña o falló su conexión, el webhook.

import type Stripe from "stripe";
import type { SupabaseClient } from "@supabase/supabase-js";

export type OrderLine = { id: number; quantity: number; price: number; variant: string };

/** Stripe admite 500 caracteres por metadato. */
const CHUNK = 500;
const MAX_CHUNKS = 30;

const clean = (value: unknown, max: number) =>
  typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";

/** Líneas del carrito → metadatos («id:cantidad:céntimos:variante», troceado). */
export function linesToMetadata(items: any[], unitPrices: Record<number, number>): Record<string, string> {
  const text = items
    .map((item) => {
      const id = Number(item.id);
      const variant = [item.selectedColor, item.selectedFinish].map((v) => clean(v, 40)).filter(Boolean).join(" / ");
      return [id, Number(item.quantity), Math.round(unitPrices[id] * 100), encodeURIComponent(variant)].join(":");
    })
    .join(",");
  const metadata: Record<string, string> = {};
  for (let i = 0; i * CHUNK < text.length; i++) {
    if (i >= MAX_CHUNKS) throw new Error("El carrito no cabe en los metadatos del pago.");
    metadata[`items_${i}`] = text.slice(i * CHUNK, (i + 1) * CHUNK);
  }
  return metadata;
}

export function linesFromMetadata(metadata: Stripe.Metadata): OrderLine[] {
  let text = "";
  for (let i = 0; metadata[`items_${i}`]; i++) text += metadata[`items_${i}`];
  if (!text) return [];
  return text.split(",").map((line) => {
    const [id, quantity, cents, variant] = line.split(":");
    return { id: Number(id), quantity: Number(quantity), price: Number(cents) / 100, variant: decodeURIComponent(variant ?? "") };
  });
}

/**
 * Datos de contacto del formulario de pago, comprobados. Devuelve null si falta algo.
 * El teléfono va al final de la dirección: la tabla orders no tiene una columna para él.
 */
export function contactMetadata(body: any, isPickup: boolean): Record<string, string> | null {
  const name = clean(body?.name, 120);
  const email = clean(body?.email, 160);
  const phone = clean(body?.phone, 20).replace(/[\s().-]/g, "");
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\+?\d{9,15}$/.test(phone)) return null;

  if (isPickup) {
    return { customer_name: name, customer_email: email, shipping_address: `RECOGIDA EN TIENDA - Cliente: ${name} - Tel. ${phone}` };
  }
  const address = clean(body?.address, 250);
  const city = clean(body?.city, 100);
  const postalCode = clean(body?.postalCode, 12);
  if (!address || !city || !/^\d{5}$/.test(postalCode)) return null; // solo enviamos a España
  return { customer_name: name, customer_email: email, shipping_address: `${address}, ${postalCode}, ${city} - Tel. ${phone}` };
}

async function findOrderId(supabase: SupabaseClient, paymentIntentId: string): Promise<number | null> {
  const { data, error } = await supabase
    .from("orders")
    .select("id")
    .eq("stripe_payment_intent_id", paymentIntentId)
    .order("id")
    .limit(1);
  if (error) throw error;
  return data?.[0]?.id ?? null;
}

/**
 * Guarda el pedido de un pago confirmado, si no está guardado ya. Devuelve su id, o null si el pago
 * no lleva los datos de un pedido de la web.
 */
export async function saveOrder(supabase: SupabaseClient, pi: Stripe.PaymentIntent): Promise<number | null> {
  if (pi.status !== "succeeded") throw new Error(`El pago ${pi.id} no está confirmado.`);

  const existing = await findOrderId(supabase, pi.id);
  if (existing) return existing;

  const lines = linesFromMetadata(pi.metadata);
  const { customer_name, customer_email, shipping_address, user_id } = pi.metadata;
  if (lines.length === 0 || !customer_name || !customer_email || !shipping_address) return null;

  const { data: order, error } = await supabase
    .from("orders")
    .insert({
      user_id: user_id || null, // null: compra sin cuenta
      customer_name,
      customer_email,
      shipping_address,
      total_amount: pi.amount_received / 100,
      stripe_payment_intent_id: pi.id,
      status: "paid",
    })
    .select("id")
    .single();
  if (error) throw error;

  // Si la página de pago y el webhook lo han guardado a la vez, se queda el primero
  const firstId = await findOrderId(supabase, pi.id);
  if (firstId && firstId !== order.id) {
    await supabase.from("orders").delete().eq("id", order.id);
    return firstId;
  }

  const { error: itemsError } = await supabase.from("order_items").insert(
    lines.map((l) => ({ order_id: order.id, product_id: l.id, quantity: l.quantity, price_per_unit: l.price }))
  );
  if (itemsError) {
    // Sin líneas el pedido no sirve: se deshace para que el siguiente intento lo guarde entero
    await supabase.from("orders").delete().eq("id", order.id);
    throw itemsError;
  }
  return order.id;
}
