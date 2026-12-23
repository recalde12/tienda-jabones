// src/lib/site.ts
// Configuración central del sitio: se usa en metadata, sitemap, robots y datos estructurados (JSON-LD).
// Cambia el dominio en la variable de entorno NEXT_PUBLIC_SITE_URL (en .env.local y en Vercel).

/**
 * URL base de producción. Sin barra final.
 * Prioridad: NEXT_PUBLIC_SITE_URL > URL de Vercel > localhost.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "") ||
  "http://localhost:3000"
).replace(/\/$/, "");

/**
 * Copias de la web en *.vercel.app (preproducción y pruebas): no deben salir en Google, porque
 * competirían con la web real. Producción necesita NEXT_PUBLIC_SITE_URL con el dominio propio: si se
 * borrara en Vercel, SITE_URL pasaría a ser *.vercel.app y la web real dejaría de indexarse.
 */
export const IS_STAGING = new URL(SITE_URL).hostname.endsWith(".vercel.app");

export const siteConfig = {
  name: "La Flor de Malaura",
  shortName: "Malaura",
  url: SITE_URL,
  description:
    "Jabones artesanales hechos a mano por Laura y María. Cruelty-free, sin parabenos ni sulfatos. Tienda en San Martín de la Vega (Madrid) y envíos a toda España.",
  locale: "es_ES",
  // Imagen para redes sociales (Open Graph). 1200x630 recomendado.
  ogImage: "/logo-malaura-banner.png",

  business: {
    legalName: "La Flor de Malaura",
    email: "laflordemalaura@gmail.com",
    phones: ["+34669788574", "+34619326449"],
    whatsapp: "+34669788574",
    address: {
      street: "Av. del Alcalde Antonio Chapado, 29",
      locality: "San Martín de la Vega",
      region: "Comunidad de Madrid",
      postalCode: "28330",
      country: "ES",
    },
    geo: { lat: 40.2074705, lng: -3.5756814 },
    // Ficha de Google Business (reseñas, mapa)
    googlePlaceId: "ChIJsdhiNAAXQg0Rn11LyBDmPE4",
    // Horario de la tienda: el MISMO que la ficha de Google Business. Fuente única para la web
    // (pie, home) y los datos estructurados. Si cambia, cámbialo aquí y en la ficha de Google.
    openingHours: [
      { label: "Lunes a viernes", days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "10:00", closes: "20:30" },
      { label: "Sábados", days: ["Saturday"], opens: "09:00", closes: "14:00" },
    ],
    closedLabel: "Domingos cerrado",
  },

  // Titular de la web: datos obligatorios del aviso legal (LSSI-CE, art. 10)
  legal: {
    owner: "María Fernanda Recalde García",
    nif: "53135514V",
  },

  social: {
    instagram: "https://instagram.com/flordemalaura",
    facebook:
      "https://www.facebook.com/profile.php?id=61582573412425&locale=es_ES",
  },
};

export type SiteConfig = typeof siteConfig;

const placeId = siteConfig.business.googlePlaceId;
/** Ficha de la tienda en Google Maps */
export const GOOGLE_MAPS_PLACE_URL = `https://www.google.com/maps/place/?q=place_id:${placeId}`;
/** Reseñas de la tienda en Google */
export const GOOGLE_REVIEWS_URL = `https://search.google.com/local/reviews?placeid=${placeId}`;
/** Formulario para escribir una reseña en Google */
export const GOOGLE_WRITE_REVIEW_URL = `https://search.google.com/local/writereview?placeid=${placeId}`;

/** "09:00" -> "9:00" (como se escribe en español). */
const shortTime = (t: string) => t.replace(/^0/, "");

/** Líneas de horario para mostrar: ["Lunes a viernes: 10:00–20:30", "Sábados: 9:00–14:00", "Domingos cerrado"]. */
export function openingHoursLines(): string[] {
  const { openingHours, closedLabel } = siteConfig.business;
  return [
    ...openingHours.map((h) => `${h.label}: ${shortTime(h.opens)}–${shortTime(h.closes)}`),
    closedLabel,
  ];
}
