// src/lib/editorial.ts
// Textos editoriales de la web (buscador "¿Qué necesita tu piel?", ingredientes destacados,
// "Ideal para"...). Están en código y no en la BD para no tocar Supabase; se enlazan con
// cada producto por su slug (src/lib/products.ts → slugify(name)).
// Todo sale de las descripciones reales de cada jabón. Si un producto cambia de nombre,
// actualiza aquí su slug. Precio, peso, foto y nombre siempre vienen de la BD.

export type Ingredient = { name: string; benefit: string };

export type ProductNotes = {
  /** Frase corta para el buscador: por qué este jabón encaja con esa necesidad. */
  why: string;
  ingredients: Ingredient[];
  idealFor: string[];
  /** Pestaña "Cómo usarlo" para productos que no son jabón (los jabones ya tienen la suya). */
  usage?: string;
  /** Preguntas frecuentes de la ficha (se envían también a Google como datos estructurados). */
  faqs?: { q: string; a: string }[];
};

const BALSAMO: ProductNotes = {
  why: "Bálsamo labial hecho a mano que cuida tus labios del frío y la sequedad.",
  ingredients: [],
  idealFor: ["Labios secos o agrietados"],
  usage: "Aplica una pequeña cantidad con la yema del dedo sobre los labios.\nRepite siempre que lo necesites, sobre todo con frío o viento.",
};

export const PRODUCT_NOTES: Record<string, ProductNotes> = {
  "jabon-artesanal-malaura": {
    why: "Con leche de cabra. Un jabón suave, pensado para las pieles más sensibles.",
    ingredients: [{ name: "Leche de cabra", benefit: "Suaviza" }],
    idealFor: ["Piel sensible"],
  },
  "jabon-caricia-de-seda": {
    why: "Avena coloidal y miel pura. Suave, hidratante y agradable en la piel sensible.",
    ingredients: [
      { name: "Avena coloidal", benefit: "Para suavizar" },
      { name: "Miel pura", benefit: "Para hidratar" },
    ],
    idealFor: ["Piel sensible", "Piel seca"],
  },
  "jabon-de-elixir-verde": {
    why: "Aloe vera: limpia con suavidad e hidrata sin dejar sensación grasa.",
    ingredients: [{ name: "Aloe vera", benefit: "Hidrata" }],
    idealFor: ["Piel sensible"],
  },
  "jabon-amanecer-citrico": {
    why: "Aceite esencial de limón, astringente y purificante. Deja la piel limpia y fresca sin resecar.",
    ingredients: [{ name: "Aceite esencial de limón", benefit: "Purifica" }],
    idealFor: ["Piel mixta o grasa"],
  },
  "jabon-flor-de-noche": {
    why: "Carbón activo que arrastra las impurezas, con aceite de coco para una suavidad extra.",
    ingredients: [
      { name: "Carbón activo", benefit: "Limpia impurezas" },
      { name: "Aceite de coco", benefit: "Suaviza" },
    ],
    idealFor: ["Piel grasa"],
  },
  "jabon-perla-oriental": {
    why: "Extracto de arroz: ilumina y unifica el tono de la piel.",
    ingredients: [{ name: "Extracto de arroz", benefit: "Ilumina" }],
    idealFor: ["Piel apagada", "Tono irregular"],
  },
  "jabon-de-flor-de-azahar": {
    why: "Naranja y vitamina C: limpieza efectiva y un extra de luminosidad.",
    ingredients: [
      { name: "Naranja", benefit: "Limpia" },
      { name: "Vitamina C", benefit: "Aporta luz" },
    ],
    idealFor: ["Piel apagada"],
  },
  "jabon-chispa-vital": {
    why: "Granos de café y aceite de naranja dulce: exfolia suavemente y huele a desayuno de domingo.",
    ingredients: [
      { name: "Granos de café", benefit: "Exfolian" },
      { name: "Aceite de naranja dulce", benefit: "Perfuma" },
    ],
    idealFor: ["Exfoliar"],
  },
  "jabon-flor-silvestre": {
    why: "Aceite esencial de lavanda: un aroma clásico para la ducha del final del día.",
    ingredients: [{ name: "Aceite esencial de lavanda", benefit: "Perfuma" }],
    idealFor: ["Relajarse"],
  },
  "jabon-jardin-secreto": {
    why: "Rosa mosqueta y agua de rosas: deja la piel suave y con un aroma delicado.",
    ingredients: [
      { name: "Rosa mosqueta", benefit: "Cuida" },
      { name: "Agua de rosas", benefit: "Suaviza" },
    ],
    idealFor: ["Piel madura"],
  },
  "raiz-de-olivo": {
    why: "Polifenoles y vitamina E: una limpieza suave para el día a día.",
    ingredients: [
      { name: "Polifenoles", benefit: "Antioxidantes" },
      { name: "Vitamina E", benefit: "Antioxidante" },
    ],
    idealFor: ["Piel madura"],
  },
  ginger: {
    why: "Jengibre, un ingrediente con carácter para la limpieza de cada día.",
    ingredients: [{ name: "Jengibre", benefit: "Antioxidante" }],
    idealFor: ["Uso diario"],
    faqs: [
      {
        q: "¿Para qué sirve el jabón de jengibre?",
        a: "Para lo mismo que cualquier buen jabón: lavar manos y cuerpo. Lo que cambia es el jengibre de su receta, un ingrediente antioxidante, y el carácter que le da. Es un cosmético: no trata problemas de la piel ni sustituye a un producto de farmacia.",
      },
      {
        q: "¿Se puede usar jabón de jengibre en la cara?",
        a: "Puedes usarlo si tu piel no es sensible. Pruébalo antes en una zona pequeña, evita el contorno de los ojos y aclara bien. Si te molesta, deja de usarlo.",
      },
      {
        q: "¿Cómo se usa?",
        a: "Humedece el jabón y la piel, haz espuma con las manos y aclara. Entre usos, déjalo secar en una jabonera con drenaje.",
      },
    ],
  },
  "cesta-mediana": {
    why: "Diez jabones artesanales variados y algún detalle sorpresa.",
    ingredients: [],
    idealFor: [],
    faqs: [
      {
        q: "¿Qué lleva la Cesta Mediana?",
        a: "Diez jabones artesanales variados y algún detalle sorpresa, montados en una cesta lista para regalar.",
      },
      {
        q: "¿Puedo recogerla en la tienda?",
        a: "Sí, gratis. Elige «Recogida» al pagar y pasa a por ella por nuestra tienda de San Martín de la Vega (Madrid) cuando recibas el email de confirmación.",
      },
    ],
  },
  "pack-duo": {
    why: "Una caja regalo con los panales que tú elijas.",
    ingredients: [],
    idealFor: [],
    faqs: [
      {
        q: "¿Cómo elijo los jabones del Pack Dúo?",
        a: "Después de comprar, escríbenos por WhatsApp al 669 78 85 74 y dinos qué panales quieres. Si nos dejas elegir a nosotras, te preparamos una combinación.",
      },
      {
        q: "¿Viene listo para regalar?",
        a: "Sí. Te preparamos los jabones en una caja exclusiva.",
      },
    ],
  },
  "balsamo-malaura-rojo": BALSAMO,
  "balsamo-malaura-neutro": BALSAMO,
};

/**
 * Productos que son el mismo artículo en varias versiones. Cada versión es un producto
 * distinto en la BD (así el pedido y el email dicen cuál se ha comprado); en la ficha se
 * muestran como un selector que enlaza a la otra versión.
 */
export const PRODUCT_VARIANTS: { label: string; options: { name: string; slug: string }[] }[] = [
  {
    label: "Color",
    options: [
      { name: "Rojo", slug: "balsamo-malaura-rojo" },
      { name: "Neutro", slug: "balsamo-malaura-neutro" },
    ],
  },
];

export function variantsFor(slug: string) {
  return PRODUCT_VARIANTS.find((group) => group.options.some((o) => o.slug === slug));
}

/** Opciones del buscador "¿Qué necesita tu piel hoy?" y los jabones que recomienda cada una. */
export const SKIN_NEEDS: { id: string; label: string; slugs: string[] }[] = [
  { id: "sensible", label: "Piel sensible", slugs: ["jabon-artesanal-malaura", "jabon-caricia-de-seda", "jabon-de-elixir-verde"] },
  { id: "grasa", label: "Grasa o mixta", slugs: ["jabon-amanecer-citrico", "jabon-flor-de-noche"] },
  { id: "luz", label: "Apagada, sin luz", slugs: ["jabon-perla-oriental", "jabon-de-flor-de-azahar"] },
  { id: "exfoliar", label: "Quiero exfoliar", slugs: ["jabon-chispa-vital"] },
  { id: "relax", label: "Quiero relajarme", slugs: ["jabon-flor-silvestre"] },
  { id: "madura", label: "Piel madura", slugs: ["jabon-jardin-secreto", "raiz-de-olivo"] },
];

/** Panales destacados en la home (los tres primeros son los que más citan las reseñas). */
export const FEATURED_SLUGS = ["jabon-flor-de-noche", "jabon-artesanal-malaura", "jabon-perla-oriental", "jabon-caricia-de-seda"];

/** Niveles del Club Malaura (mismos umbrales que LoyaltyLevel y el webhook de Stripe). */
export const CLUB_LEVELS = [
  { name: "Bronce", rule: "Desde tu primer pedido", className: "bg-[#E7CBA9] text-espresso" },
  { name: "Plata", rule: "A partir de 15 pedidos", className: "bg-[#D9D4CC] text-espresso" },
  { name: "Oro", rule: "A partir de 30 pedidos", className: "bg-honey text-espresso" },
  { name: "Diamante", rule: "A partir de 45 pedidos", className: "bg-[#BFD6D2] text-espresso" },
  { name: "Platino", rule: "A partir de 60 pedidos", className: "bg-espresso text-cream" },
];

export const WHATSAPP_NUMBER = "34669788574";
export const WHATSAPP_DISPLAY = "669 78 85 74";
export const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  "La flor de malaura jabones, Av. del Alcalde Antonio Chapado 29, San Martín de la Vega"
)}`;

/**
 * Enlace a WhatsApp con el mensaje ya escrito. `from` es la página de la que viene: se añade al
 * final del mensaje para que en la tienda se sepa que ese cliente llega desde la web (así se
 * cuenta también a quien no acepta las cookies).
 */
export function whatsappUrl(from: string, text = "¡Hola! Tengo una pregunta."): string {
  const message = `${text}\n\n(Te escribo desde la web: ${from})`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
