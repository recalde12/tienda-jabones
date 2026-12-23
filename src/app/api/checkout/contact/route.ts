// src/app/api/checkout/contact/route.ts
// Guarda en el pago los datos de contacto y envío, justo antes de cobrar.

import { NextResponse } from "next/server";
import Stripe from "stripe";
import { contactMetadata } from "@/lib/orders";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: "2024-06-20" });

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const clientSecret = String(body.clientSecret ?? "");
    const pi = await stripe.paymentIntents.retrieve(clientSecret.split("_secret_")[0]);
    // Solo quien tiene el secreto de este pago puede cambiar sus datos, y nunca después de pagar
    if (pi.client_secret !== clientSecret || pi.status === "succeeded" || pi.status === "canceled") {
      return NextResponse.json({ error: "Este pago ya no está disponible. Recarga la página." }, { status: 400 });
    }

    const metadata = contactMetadata(body, pi.metadata.delivery_method === "Recogida en Tienda");
    if (!metadata) {
      return NextResponse.json({ error: "Revisa tu nombre, tu email, tu teléfono y la dirección de envío." }, { status: 400 });
    }

    await stripe.paymentIntents.update(pi.id, { metadata });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Error guardando los datos de contacto del pago:", error);
    return NextResponse.json({ error: "No se pudo preparar el pago. Inténtalo de nuevo." }, { status: 500 });
  }
}
