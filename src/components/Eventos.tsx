// src/components/Eventos.tsx
// Piezas de las páginas de eventos (/bodas y /comuniones). Contenido en lib/events.ts.

import Image from "next/image";
import Link from "next/link";
import { BodasForm } from "@/components/BodasForm";
import { WHATSAPP_DISPLAY, whatsappUrl } from "@/lib/editorial";
import { EVENT_GALLERY, EVENT_STEPS, type EventIdea } from "@/lib/events";
import { formatPrice, type Product } from "@/lib/products";

const eyebrowClass = "text-[13px] font-bold tracking-[0.18em] uppercase text-honey-dark";
const h2 = "font-serif text-3xl sm:text-[42px] font-semibold leading-tight";

export function EventHero({
  eyebrow,
  h1,
  intro,
  whatsappText,
  product,
}: {
  eyebrow: string;
  h1: string;
  intro: string;
  /** Mensaje con el que se abre WhatsApp */
  whatsappText: string;
  /** Detalle de la foto y del precio «desde» */
  product?: Product;
}) {
  return (
    <section className="container mx-auto px-4 pt-10 pb-16 sm:pt-14 sm:pb-20 flex flex-wrap items-center gap-10 lg:gap-12">
      <div className="flex-1 basis-[460px] min-w-0 flex flex-col gap-5">
        <span className={eyebrowClass}>{eyebrow}</span>
        <h1 className="font-serif font-semibold text-[36px] sm:text-[52px] leading-[1.06]">{h1}</h1>
        <p className="text-lg sm:text-[19px] leading-relaxed text-cocoa max-w-[560px]">{intro}</p>
        <div className="flex flex-wrap gap-3">
          <a href="#presupuesto" className="inline-flex items-center justify-center min-h-[52px] px-8 rounded-full bg-espresso text-cream font-bold hover:bg-black transition-colors">
            Pedir presupuesto
          </a>
          <a
            href={whatsappUrl(eyebrow, whatsappText)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 min-h-[52px] px-7 rounded-full border-2 border-espresso text-espresso font-bold hover:bg-espresso hover:text-cream transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 20l1.4-4A8 8 0 1 1 8 18.6z" /></svg>
            WhatsApp {WHATSAPP_DISPLAY}
          </a>
        </div>
        {product && (
          <p className="text-[15px] text-cocoa">
            Detalles desde <strong className="text-espresso">{formatPrice(product.price)}</strong> la unidad. En pedidos de muchas unidades, normalmente
            sale más barata.
          </p>
        )}
      </div>
      {product && (
        <div className="flex-1 basis-[440px] min-w-0 relative h-[320px] sm:h-[520px] rounded-[28px] overflow-hidden">
          <Image src={product.image_url} alt={`${product.name} en tonos botánicos como detalle para invitados`} fill priority sizes="(max-width: 900px) 100vw, 50vw" className="object-cover" />
        </div>
      )}
    </section>
  );
}

export function EventGallery({
  text = "Cada evento es distinto: adaptamos los jabones, los colores, el envoltorio y la etiqueta a cada celebración.",
  className = "",
}: {
  text?: string;
  className?: string;
}) {
  return (
    <section aria-labelledby="hechos" className={`container mx-auto px-4 pb-16 sm:pb-20 flex flex-col gap-8 ${className}`}>
      <div className="flex flex-col gap-3 max-w-[640px]">
        <span className={eyebrowClass}>Hechos por nosotras</span>
        <h2 id="hechos" className={h2}>Detalles que ya hemos creado</h2>
        <p className="text-[17px] leading-relaxed text-cocoa">{text}</p>
      </div>
      <div className="columns-1 sm:columns-2 lg:columns-3 gap-6">
        {EVENT_GALLERY.map((photo) => (
          <figure key={photo.src} className="break-inside-avoid mb-6 flex flex-col gap-3">
            <Image
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="w-full h-auto rounded-[22px] bg-sand"
            />
            <figcaption className="flex flex-col gap-1.5">
              <span className="self-start px-3 py-1 rounded-full bg-sand text-[13px] font-bold text-espresso">{photo.event}</span>
              <span className="text-[15px] leading-relaxed text-cocoa">{photo.text}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export function EventSteps() {
  return (
    <section className="bg-sand py-16 sm:py-20 px-4">
      <div className="container mx-auto flex flex-col gap-10">
        <h2 className={h2}>Así de fácil</h2>
        <ol className="grid md:grid-cols-3 gap-8">
          {EVENT_STEPS.map((step, i) => (
            <li key={step.title} className="flex flex-col gap-4">
              <span className="hexagon w-[84px] h-[73px] bg-honey text-espresso flex items-center justify-center font-serif text-3xl font-bold" aria-hidden="true">{i + 1}</span>
              <h3 className="font-serif text-2xl font-semibold">{step.title}</h3>
              <p className="text-base leading-relaxed text-cocoa">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function EventIdeas({ ideas, title = "Ideas de detalles" }: { ideas: EventIdea[]; title?: string }) {
  if (!ideas.length) return null;
  return (
    <section className="container mx-auto px-4 py-16 sm:py-20 flex flex-col gap-8">
      <h2 className={h2}>{title}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {ideas.map((idea) => (
          <Link key={idea.title} href={idea.href} className="group flex flex-col gap-3 text-espresso">
            <div className="relative aspect-square rounded-[22px] overflow-hidden bg-sand">
              <Image src={idea.image} alt={idea.title} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
            </div>
            <div className="flex flex-wrap justify-between gap-x-3 items-baseline">
              <h3 className="font-serif text-xl font-semibold group-hover:text-honey-dark">{idea.title}</h3>
              <strong className="whitespace-nowrap">{idea.price}</strong>
            </div>
            <p className="text-[15px] leading-relaxed text-cocoa">{idea.text}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

/** Formulario de presupuesto. `event` es el tipo de evento que sale ya elegido. */
export function EventQuote({ event }: { event?: string }) {
  return (
    <section id="presupuesto" className="bg-espresso text-cream py-16 sm:py-20 px-4 scroll-mt-24">
      <div className="container mx-auto flex flex-wrap gap-10 lg:gap-14">
        <div className="flex-1 basis-[340px] min-w-0 flex flex-col gap-5">
          <h2 className={h2}>Pide tu presupuesto sin compromiso</h2>
          <p className="text-[17px] leading-relaxed text-latte">
            Cuéntanos qué tienes en mente y te respondemos con ideas y precio. Si lo prefieres, escríbenos directamente por
            WhatsApp al {WHATSAPP_DISPLAY}.
          </p>
        </div>
        <div className="flex-1 basis-[520px] min-w-0">
          <BodasForm event={event} />
        </div>
      </div>
    </section>
  );
}
