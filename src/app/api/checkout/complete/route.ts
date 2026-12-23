// src/app/api/checkout/complete/route.ts
// Guarda el pedido en cuanto el pago se confirma. Si esto no llega a ejecutarse, lo guarda el webhook.

import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";
import { saveOrder } from "@/lib/orders";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: "2024-06-20" });

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const clientSecret = String(body.clientSecret ?? "");
    const pi = await stripe.paymentIntents.retrieve(clientSecret.split("_secret_")[0]);
    if (pi.client_secret !== clientSecret || pi.status !== "succeeded") {
      return NextResponse.json({ error: "El pago no está confirmado." }, { status: 400 });
    }

    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
    const orderId = await saveOrder(supabase, pi);
    return NextResponse.json({ ok: orderId !== null });
  } catch (error) {
    console.error("Error guardando el pedido (lo reintentará el webhook):", error);
    return NextResponse.json({ error: "No se pudo guardar el pedido." }, { status: 500 });
  }
}
