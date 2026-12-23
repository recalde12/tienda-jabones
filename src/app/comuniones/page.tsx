// src/app/comuniones/page.tsx
// Detalles de comunión: jabones personalizados. Comparte piezas con /bodas (components/Eventos).

import type { Metadata } from "next";
import Link from "next/link";
import { EventGallery, EventHero, EventIdeas, EventQuote, EventSteps } from "@/components/Eventos";
import { Faq, type FaqItem } from "@/components/Faq";
import { BreadcrumbJsonLd } from "@/components/JsonLd";
import { getCatalogSafe, indexBySlug } from "@/lib/catalog";
import { WHATSAPP_DISPLAY } from "@/lib/editorial";
import { eventIdeas } from "@/lib/events";

const title = "Detalles de comunión: jabones personalizados";
const description =
  "Detalles de comunión hechos a mano: flores, ositos y panales de jabón con el nombre y la fecha en la etiqueta. Cuéntanos tu idea y pide presupuesto.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/comuniones" },
  openGraph: {
    title: `${title} | La Flor de Malaura`,
    description,
    url: "/comuniones",
    images: [{ url: "/images/flores.jpg", alt: "Piruletas de jabón con forma de flor para detalles de comunión" }],
  },
};

const faqs: FaqItem[] = [
  {
    q: "¿Qué detalles de comunión puedo elegir?",
    a: "Los más fáciles de repartir son las piruletas de jabón con forma de flor, los ositos y los panales con abeja. Para padrinos y abuelos puedes hacer algo más especial, como una caja con los aromas que más les gusten.",
  },
  {
    q: "¿Qué puede poner la etiqueta?",
    a: "Lo que quieras: el nombre de quien hace la comunión, la fecha y un mensaje de agradecimiento para tus invitados.",
  },
  {
    q: "¿Con cuánta antelación tengo que pedirlos?",
    a: "Cuanto antes, mejor: abril y mayo son los meses de más comuniones y cada pieza se hace a mano. Dinos la fecha y te confirmamos si llegamos y cuándo estarían listos.",
  },
  {
    q: "¿Cuánto cuestan?",
    a: "Depende del jabón, de la cantidad y de la presentación. Al ser pedidos de muchas unidades, normalmente cada una sale más barata que comprándola suelta. Dinos cuántos sois y te enviamos ideas con precio, sin compromiso.",
  },
  {
    q: "¿Cómo pido presupuesto?",
    a: `Rellena el formulario de esta página o escríbenos por WhatsApp al ${WHATSAPP_DISPLAY} con la fecha y el número de invitados.`,
  },
  {
    q: "¿Puedo recogerlos en la tienda?",
    a: "Sí, gratis, en nuestra tienda de San Martín de la Vega (Madrid). También te los podemos enviar.",
  },
];

export default async function ComunionesPage() {
  const products = await getCatalogSafe();

  return (
    <div>
      <BreadcrumbJsonLd items={[{ name: "Inicio", path: "/" }, { name: "Comuniones", path: "/comuniones" }]} />

      <EventHero
        eyebrow="Comuniones"
        h1="Detalles de comunión: jabones hechos a mano con su nombre"
        intro="Flores, ositos y panales de jabón para agradecer a tus invitados que os acompañen. Elegimos contigo el aroma, el color y la presentación, y ponemos el nombre y la fecha en la etiqueta."
        whatsappText="¡Hola! Me gustaría pedir presupuesto para detalles de comunión."
        product={indexBySlug(products).get("piruleta-de-jabon")}
      />
      <EventIdeas ideas={eventIdeas(products, "padrinos y abuelos")} title="Ideas de detalles de comunión" />
      <EventSteps />
      <EventGallery
        className="pt-16 sm:pt-20"
        text="Son de bodas, bautizos y otros eventos: para tu comunión adaptamos los jabones, los colores, el envoltorio y la etiqueta."
      />
      <EventQuote event="Comunión" />

      <section className="container mx-auto px-4 py-16 sm:py-20 max-w-[900px] flex flex-col gap-10">
        <Faq faqs={faqs} title="Preguntas sobre detalles de comunión" />
        <p className="text-lg text-cocoa">
          ¿Celebras otra cosa?{" "}
          <Link href="/bodas" className="font-bold text-honey-dark underline underline-offset-4">Mira los detalles para bodas y bautizos</Link>.
        </p>
      </section>
    </div>
  );
}
