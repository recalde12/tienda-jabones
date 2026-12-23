// src/lib/descriptions.ts
// Descripciones revisadas de algunos productos. Los textos originales de la BD prometían efectos
// que un cosmético no puede prometer («regenera tus células», «estimula la circulación»…,
// Reglamento UE 655/2013) o tenían erratas. Así se corrigen en toda la web sin tocar Supabase.
//
// Cada texto solo se aplica mientras la BD conserve la frase `replaces`: si cambias la
// descripción de un producto en Supabase, se muestra la tuya y esta deja de usarse.

import { slugify, type Product } from "@/lib/products";

const REVIEWED: Record<string, { replaces: string; text: string }> = {
  "jabon-artesanal-malaura": {
    replaces: "calmantes",
    text: "Un jabón suave, elaborado con leche de cabra y pensado para las pieles más delicadas.",
  },
  "jabon-flor-silvestre": {
    replaces: "liberar el estrés",
    text: "Con aceite esencial de lavanda. Un aroma clásico para la ducha del final del día.",
  },
  "jabon-jardin-secreto": {
    replaces: "juventud natural",
    text: "Con rosa mosqueta y agua de rosas. Deja la piel suave y con un aroma delicado.",
  },
  "jabon-chispa-vital": {
    replaces: "estimula la circulación",
    text: "Con granos de café natural y aceite de naranja dulce. Exfolia suavemente y huele a desayuno de domingo.",
  },
  "jabon-flor-de-noche": {
    replaces: "cierra los poros",
    text: "Con carbón activo, que arrastra las impurezas, y aceite de coco, que aporta una suavidad extra. Para una limpieza a fondo de la piel grasa o mixta.",
  },
  "jabon-de-elixir-verde": {
    replaces: "calma rojeces",
    text: "Con aloe vera. Limpia con suavidad e hidrata sin dejar sensación grasa.",
  },
  "raiz-de-olivo": {
    replaces: "envejecimiento",
    text: "Con polifenoles y vitamina E. Una limpieza suave para el día a día.",
  },
  "ritual-dia-y-noche": {
    replaces: "regenera tus células",
    text: "Naranja para empezar el día y aloe vera para terminarlo. Dos jabones, dos momentos.",
  },
  "ying-yang": {
    replaces: "detox profundo",
    text: "Dos jabones que se complementan: uno para una limpieza a fondo y otro más suave, para que la piel no quede tirante.",
  },
  "secreto-de-cleopatra": {
    replaces: "regeneradoras",
    text: "Leche de cabra y rosas: un jabón suave y otro de aroma envolvente. Un capricho para la ducha de cada día.",
  },
  "cesta-mediana": {
    replaces: "un total de 10 jabones mas",
    text: "Diez jabones artesanales variados y algún detalle sorpresa, en una cesta lista para regalar.",
  },
};

export function withReviewedDescription(product: Product): Product {
  const reviewed = REVIEWED[slugify(product.name)];
  return reviewed && product.description?.includes(reviewed.replaces) ? { ...product, description: reviewed.text } : product;
}
