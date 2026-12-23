// src/lib/events.ts
// Contenido común de las páginas de eventos (/bodas y /comuniones).

import { indexBySlug } from "@/lib/catalog";
import { formatPrice, productPath, type Product } from "@/lib/products";

export const EVENT_STEPS = [
  { title: "Cuéntanos tu evento", text: "La fecha, el número de invitados y el estilo de la celebración." },
  { title: "Lo diseñamos juntas", text: "Elegimos contigo el aroma, el color, la presentación y la etiqueta personalizada." },
  { title: "Listos para regalar", text: "Recógelos gratis en nuestra tienda de San Martín de la Vega o te los enviamos." },
];

export type EventPhoto = { src: string; width: number; height: number; event: string; alt: string; text: string };

// Fotos reales de detalles que ya hemos hecho (public/eventos). Tamaños = los de cada archivo.
export const EVENT_GALLERY: EventPhoto[] = [
  {
    src: "/eventos/boda-ramilletes-margaritas.jpg",
    width: 813,
    height: 1100,
    event: "Boda",
    alt: "Ramilletes de margaritas de jabón de colores en cucuruchos de arpillera con paniculata, jabones con rama de olivo y etiquetas personalizadas para una boda",
    text: "Ramilletes de margaritas de jabón en cucurucho de arpillera con paniculata, jabones con rama de olivo y ositos. Etiqueta con los nombres de los novios y la fecha.",
  },
  {
    src: "/eventos/bautizo-margaritas-blancas.jpg",
    width: 1100,
    height: 1003,
    event: "Bautizo",
    alt: "Margaritas blancas de jabón en cucuruchos de arpillera con paniculata y etiqueta personalizada «Mi bautizo»",
    text: "Margaritas blancas de jabón en cucurucho de arpillera con paniculata y etiqueta «Mi bautizo» con el nombre y la fecha.",
  },
  {
    src: "/eventos/carrera-atletismo-flores.jpg",
    width: 1100,
    height: 825,
    event: "Carrera de atletismo",
    alt: "Flores de jabón de colores sobre tarjetas personalizadas «¡Enhorabuena! Tus pies corren, tu esfuerzo florece» para los corredores",
    text: "Flores de jabón sobre tarjeta personalizada para los corredores: «¡Enhorabuena! Tus pies corren, tu esfuerzo florece».",
  },
  {
    src: "/eventos/boda-osito-etiqueta.jpg",
    width: 822,
    height: 1100,
    event: "Boda",
    alt: "Osito de jabón envuelto en celofán, atado con cordel y con etiqueta personalizada «Gracias por acompañarnos»",
    text: "Osito de jabón envuelto en celofán, atado con cordel y con su etiqueta «Gracias por acompañarnos».",
  },
];

export type EventIdea = { href: string; image: string; title: string; price: string; text: string };

/** Productos que mejor funcionan como detalle, con el precio actual de la BD. */
export function eventIdeas(products: Product[], packDuoFor: string): EventIdea[] {
  const bySlug = indexBySlug(products);
  const piruleta = bySlug.get("piruleta-de-jabon");
  const osito = bySlug.get("jabon-osito-amoroso");
  const panal = bySlug.get("jabon-caricia-de-seda");
  const packDuo = bySlug.get("pack-duo");
  const cheapestPanal = products
    .filter((p) => p.category === "panales")
    .reduce<Product | null>((min, p) => (!min || Number(p.price) < Number(min.price) ? p : min), null);

  return [
    piruleta && { href: productPath(piruleta), image: piruleta.image_url, title: piruleta.name, price: formatPrice(piruleta.price), text: "En tonos botánicos. Un recuerdo útil que decora y perfuma." },
    osito && { href: productPath(osito), image: osito.image_url, title: osito.name, price: formatPrice(osito.price), text: "Dosis de ternura y limpieza, en el color que elijas." },
    panal && cheapestPanal && { href: "/productos", image: panal.image_url, title: "Panal con abeja", price: `desde ${formatPrice(cheapestPanal.price)}`, text: "Nuestro jabón más reconocible, con el aroma de tu evento." },
    packDuo && { href: productPath(packDuo), image: packDuo.image_url, title: `${packDuo.name} para ${packDuoFor}`, price: formatPrice(packDuo.price), text: "Panales presentados en una caja exclusiva." },
  ].filter(Boolean) as EventIdea[];
}
