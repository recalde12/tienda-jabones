// src/app/bodas/page.tsx
// Jabones personalizados para bodas, bautizos y empresas. Las comuniones tienen su página: /comuniones.

import type { Metadata } from "next";
import Link from "next/link";
import { EventGallery, EventHero, EventIdeas, EventQuote, EventSteps } from "@/components/Eventos";
import { Faq, type FaqItem } from "@/components/Faq";
import { BreadcrumbJsonLd } from "@/components/JsonLd";
import { getCatalogSafe, indexBySlug } from "@/lib/catalog";
import { WHATSAPP_DISPLAY } from "@/lib/editorial";
import { eventIdeas } from "@/lib/events";

export const metadata: Metadata = {
  title: "Jabones para bodas y bautizos personalizados",
  description:
    "Jabones para bodas y bautizos con los nombres y la fecha en la etiqueta. Hechos a mano en Madrid: tú eliges aroma, color y presentación. Pide presupuesto.",
  alternates: { canonical: "/bodas" },
  openGraph: {
    title: "Jabones para bodas y bautizos personalizados | La Flor de Malaura",
    description: "Detalles de jabón artesanal para tus invitados, con etiqueta personalizada. Elegimos contigo aroma, color y presentación.",
    url: "/bodas",
    images: [{ url: "/eventos/bautizo-margaritas-blancas.jpg", width: 1100, height: 1003, alt: "Margaritas de jabón con etiqueta personalizada para un bautizo" }],
  },
};

const faqs: FaqItem[] = [
  {
    q: "¿Para qué eventos hacéis detalles?",
    a: "Para cualquier celebración en la que contéis con nosotras: bautizos, comuniones, bodas, cumpleaños, empresas o eventos deportivos como carreras…",
  },
  {
    q: "¿Hacéis etiquetas personalizadas?",
    a: "Sí. Personalizamos la etiqueta de cada detalle para tu celebración.",
  },
  {
    q: "¿Puedo elegir el aroma y los colores?",
    a: "Sí. Diseñamos cada detalle según tu evento y elegimos juntas el aroma, el color y la presentación.",
  },
  {
    q: "¿Hacéis detalles para empresas?",
    a: "Sí. Nuestras piruletas de jabón, por ejemplo, son un regalo corporativo útil que decora y perfuma.",
  },
  {
    q: "¿Sale más barato si pido muchas unidades?",
    a: "Normalmente sí: cuantas más unidades, menos cuesta cada una. Dinos cuántos invitados sois y te damos el precio para esa cantidad.",
  },
  {
    q: "¿Cómo pido presupuesto?",
    a: `Rellena el formulario de esta página o escríbenos por WhatsApp al ${WHATSAPP_DISPLAY} con la fecha, el número de invitados y lo que tienes en mente.`,
  },
  {
    q: "¿Puedo recogerlos en la tienda?",
    a: "Sí, gratis, en nuestra tienda de San Martín de la Vega (Madrid).",
  },
];

export default async function BodasPage() {
  const products = await getCatalogSafe();
  const piruleta = indexBySlug(products).get("piruleta-de-jabon");
  const ideas = eventIdeas(products, "padrinos");

  return (
    <div>
      <BreadcrumbJsonLd items={[{ name: "Inicio", path: "/" }, { name: "Bodas y eventos", path: "/bodas" }]} />

      <EventHero
        eyebrow="Bodas · Bautizos · Empresas"
        h1="Jabones para bodas y bautizos, personalizados para tus invitados"
        intro="Creamos jabones personalizados para cualquier celebración. Diseñamos cada detalle según tu evento, eligiendo juntos el aroma, el color, la presentación y la etiqueta personalizada. Un regalo artesanal que deja huella."
        whatsappText="¡Hola! Me gustaría pedir presupuesto para detalles de jabón para un evento."
        product={piruleta}
      />
      <EventGallery />
      <EventSteps />
      <EventIdeas ideas={ideas} />

      <p className="container mx-auto px-4 pb-16 text-lg text-cocoa">
        ¿Es para una comunión?{" "}
        <Link href="/comuniones" className="font-bold text-honey-dark underline underline-offset-4">Mira nuestros detalles de comunión</Link>.
      </p>

      <EventQuote />

      {/* ===== PREGUNTAS ===== */}
      <section className="container mx-auto px-4 py-16 sm:py-20 max-w-[900px]">
        <Faq faqs={faqs} title="Preguntas sobre detalles para eventos" />
      </section>
    </div>
  );
}
