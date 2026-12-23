// src/app/layout.tsx

import type { Metadata } from "next";
import Script from "next/script";
import { Lato, Playfair_Display } from "next/font/google";
import "./globals.css";

import { createServerComponentClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CookieBanner } from "@/components/CookieBanner";
import { CartProvider } from "@/context/CartContext";
import { TrackWhatsApp } from "@/components/Analytics";
import { IS_STAGING, siteConfig, SITE_URL } from "@/lib/site";
import { LocalBusinessJsonLd } from "@/components/JsonLd";

const lato = Lato({ subsets: ["latin"], weight: ["300", "400", "700"], variable: "--font-lato" });
const playfair = Playfair_Display({ subsets: ["latin"], weight: ["400", "600", "700"], style: ["normal", "italic"], variable: "--font-playfair" });

// Google Tag Manager. Solo se carga en producción para no contar visitas de desarrollo.
const GTM_ID = "GTM-PDK2HZTK";
// Sin Analytics en preproducción: sus visitas se mezclarían con las de los clientes
const gtmEnabled = process.env.NODE_ENV === "production" && !IS_STAGING;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Jabones artesanales en San Martín de la Vega (Madrid) | La Flor de Malaura",
    template: "%s | La Flor de Malaura",
  },
  // Meta descripción de la home (≤155 caracteres para que Google no la corte)
  description:
    "Jabones artesanales naturales hechos a mano por Laura y María en San Martín de la Vega (Madrid). Sin parabenos ni sulfatos. Envíos a toda España.",
  keywords: [
    "jabones artesanales",
    "jabones naturales",
    "jabón hecho a mano",
    "cosmética natural",
    "jabones sin parabenos",
    "cruelty free",
    "cestas regalo jabones",
    "La Flor de Malaura",
    "jabones Madrid",
    "San Martín de la Vega",
  ],
  authors: [{ name: "La Flor de Malaura" }],
  creator: "La Flor de Malaura",
  publisher: "La Flor de Malaura",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: SITE_URL,
    siteName: siteConfig.name,
    title: "La Flor de Malaura | Jabones Artesanales Naturales",
    description: siteConfig.description,
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: "La Flor de Malaura — Jabones artesanales naturales",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "La Flor de Malaura | Jabones Artesanales Naturales",
    description: siteConfig.description,
    images: [siteConfig.ogImage],
  },
  // La preproducción (*.vercel.app) no se indexa: sería una copia de la web real
  robots: {
    index: !IS_STAGING,
    follow: !IS_STAGING,
    googleBot: {
      index: !IS_STAGING,
      follow: !IS_STAGING,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: "/favicon.ico",
  },
  category: "shopping",
  verification: {
    google: "AHBz0hY6B_AFDTCkBMuye5rZDniJ5Budo1Rc3qRLjXw",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = cookies();
  const supabase = createServerComponentClient({ cookies: () => cookieStore });
  const { data: { session } } = await supabase.auth.getSession();

  return (
    <html lang="es">
      <body className={`${lato.variable} ${playfair.variable} ${lato.className}`}>
        {gtmEnabled && (
          <>
            {/* Consent Mode v2: por defecto DENEGADO hasta que el usuario acepte.
                Debe ejecutarse ANTES de que cargue GTM. */}
            <Script id="consent-default" strategy="beforeInteractive" dangerouslySetInnerHTML={{
              __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500});try{if(localStorage.getItem('cookie-consent')==='granted'){gtag('consent','update',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});}}catch(e){}`,
            }} />
            {/* Google Tag Manager */}
            {/* lazyOnload: GTM se descarga cuando la página ya ha cargado, para no frenarla (mejor LCP/INP) */}
            <Script id="gtm" strategy="lazyOnload" dangerouslySetInnerHTML={{
              __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`,
            }} />
            {/* Google Tag Manager (noscript) */}
            <noscript>
              <iframe
                src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
                height="0"
                width="0"
                style={{ display: "none", visibility: "hidden" }}
              />
            </noscript>
          </>
        )}
        <LocalBusinessJsonLd />
        <CartProvider>
          <Header session={session} />
          <main>{children}</main>
          <Footer />
          <CookieBanner />
          <TrackWhatsApp />
        </CartProvider>
      </body>
    </html>
  );
}