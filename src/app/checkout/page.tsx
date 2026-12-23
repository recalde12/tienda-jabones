"use client";

import { useState, useEffect, useRef, Suspense } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { useCart } from '@/context/CartContext';
import { toItem, trackEcommerce } from '@/lib/analytics';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

// Importes calculados por el servidor (/api/create-payment-intent): son los que se cobran.
type Pricing = {
  subtotal: number;
  discountAmount: number;
  discountCode: string | null;
  discountMessage: string | null;
  shippingCost: number;
  totalAmount: number;
  unitPrices: Record<number, number>;
};

function CheckoutForm({
  deliveryMethod,
  pricing,
  clientSecret,
}: {
  deliveryMethod: 'shipping' | 'pickup';
  pricing: Pricing;
  clientSecret: string;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();
  const { cart } = useCart();

  const [message, setMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [shippingInfo, setShippingInfo] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: ''
  });

  const precioEnvio = pricing.shippingCost;
  const precioFinal = pricing.totalAmount;

  const handleShippingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setShippingInfo({ ...shippingInfo, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    if (!shippingInfo.name || !shippingInfo.email || !shippingInfo.phone) {
      setMessage("Por favor, introduce nombre, email y teléfono.");
      return;
    }

    if (deliveryMethod === 'shipping') {
      if (!shippingInfo.address || !shippingInfo.city || !shippingInfo.postalCode) {
        setMessage("Por favor, rellena la dirección completa para el envío.");
        return;
      }
    }

    setIsLoading(true);

    // Los datos de contacto se guardan en el pago ANTES de cobrar: así el servidor siempre puede guardar
    // el pedido, aunque el cliente cierre la página
    try {
      const res = await fetch('/api/checkout/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientSecret, ...shippingInfo }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setMessage(data.error || "No se pudo preparar el pago. Inténtalo de nuevo.");
        setIsLoading(false);
        return;
      }
    } catch {
      setMessage("No se pudo preparar el pago. Revisa tu conexión e inténtalo de nuevo.");
      setIsLoading(false);
      return;
    }

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: window.location.origin + '/success',
        payment_method_data: {
          billing_details: {
            name: shippingInfo.name,
            email: shippingInfo.email,
            address: deliveryMethod === 'shipping' ? {
              line1: shippingInfo.address,
              city: shippingInfo.city,
              postal_code: shippingInfo.postalCode,
              country: 'ES',
            } : undefined
          }
        }
      },
      redirect: 'if_required'
    });

    if (error) {
      setMessage(error.message || "Ocurrió un error inesperado en el pago.");
      setIsLoading(false);
      return;
    }

    if (paymentIntent && paymentIntent.status === 'succeeded') {
      // Guarda el pedido en el servidor. Si falla, lo guarda el webhook de Stripe: el pago ya está hecho,
      // así que nunca se muestra un error al cliente
      await fetch('/api/checkout/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientSecret }),
        keepalive: true,
      }).catch(() => {});

      // Analítica: compra completada (activador «Compra» de Tag Manager). Solo llega a Google
      // Analytics si el cliente aceptó las cookies de análisis; nunca debe frenar el pedido.
      trackEcommerce('purchase', {
        transaction_id: paymentIntent.id,
        value: precioFinal,
        shipping: precioEnvio,
        ...(pricing.discountCode ? { coupon: pricing.discountCode } : {}),
        items: cart.map((item) => toItem({ ...item, price: pricing.unitPrices[item.id] ?? item.price }, item.quantity)),
      });

      // El uso del código de descuento lo cuenta el webhook de Stripe al confirmarse el pago.
      router.push(`/success?payment_intent=${paymentIntent.id}`);
      return;
    } else {
      setMessage("El pago no se ha completado inmediatamente. Revisa tu banco.");
    }

    setIsLoading(false);
  };

  const fmt = (amount: number) =>
    new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(amount);

  return (
    <form id="payment-form" onSubmit={handleSubmit} className="space-y-6 w-full">

      {/* --- RESUMEN DE PAGO --- */}
      <div className="bg-stone-50 p-4 rounded-lg border border-stone-200 text-sm space-y-2">
        <h4 className="font-semibold text-stone-700 mb-1">Resumen</h4>
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{fmt(pricing.subtotal)}</span>
        </div>

        {/* Descuento */}
        {pricing.discountAmount > 0 && pricing.discountCode && (
          <div className="flex justify-between text-green-700 font-medium">
            <span className="flex items-center gap-1">🏷️ Descuento ({pricing.discountCode})</span>
            <span>−{fmt(pricing.discountAmount)}</span>
          </div>
        )}

        <div className="flex justify-between pb-2 border-b border-stone-200">
          <span>Método</span>
          <span className="font-medium text-stone-600">
            {deliveryMethod === 'pickup' ? 'Recogida en Tienda' : 'Envío a Domicilio'}
          </span>
        </div>

        <div className="flex justify-between pb-2 border-b border-stone-200">
          <span>Envío</span>
          <span className={precioEnvio === 0 ? "text-green-600 font-bold" : ""}>
            {precioEnvio === 0 ? "Gratis" : fmt(precioEnvio)}
          </span>
        </div>
        <div className="flex justify-between font-bold text-lg text-stone-900">
          <span>Total a Pagar</span>
          <span>{fmt(precioFinal)}</span>
        </div>
      </div>

      {/* --- DATOS DEL CLIENTE --- */}
      <div>
        <h3 className="text-lg font-semibold">{deliveryMethod === 'shipping' ? 'Datos de contacto y envío' : 'Datos de contacto'}</h3>
        <p className="text-sm text-stone-600 mb-3">Todos los campos son obligatorios.</p>
        <div className="space-y-3">
          <label className={labelClass}>
            Nombre completo
            <input type="text" name="name" autoComplete="name" onChange={handleShippingChange} className={inputClass} required />
          </label>
          <label className={labelClass}>
            Email
            <input type="email" name="email" autoComplete="email" onChange={handleShippingChange} className={inputClass} required aria-describedby="email-help" />
          </label>
          <p id="email-help" className="text-xs text-stone-600">Aquí te llegará la confirmación del pedido. Revisa que esté bien escrito.</p>
          <label className={labelClass}>
            Teléfono
            <input type="tel" name="phone" autoComplete="tel" maxLength={20} pattern="[+]?[0-9 ]{9,19}" title="Escribe un teléfono de al menos 9 números" onChange={handleShippingChange} className={inputClass} required aria-describedby="phone-help" />
          </label>
          <p id="phone-help" className="text-xs text-stone-600">Solo lo usamos para la entrega y para avisarte si hay algún problema con tu pedido.</p>

          {deliveryMethod === 'shipping' && (
            <div className="space-y-3">
              <label className={labelClass}>
                Dirección (calle, número, piso)
                <input type="text" name="address" autoComplete="street-address" onChange={handleShippingChange} className={inputClass} required />
              </label>
              <div className="flex gap-3">
                <label className={`${labelClass} w-1/3`}>
                  C. postal
                  <input type="text" name="postalCode" autoComplete="postal-code" inputMode="numeric" maxLength={5} pattern="[0-9]{5}" title="El código postal tiene 5 números" onChange={handleShippingChange} className={inputClass} required />
                </label>
                <label className={`${labelClass} w-2/3`}>
                  Ciudad / Provincia
                  <input type="text" name="city" autoComplete="address-level2" onChange={handleShippingChange} className={inputClass} required />
                </label>
              </div>
            </div>
          )}

          {deliveryMethod === 'pickup' && (
            <div className="bg-yellow-50 p-3 rounded-md border border-yellow-200 text-sm text-yellow-800">
              📍 <strong>Recogida en tienda:</strong> Podrás recoger tu pedido en nuestra tienda física una vez recibas el email de confirmación.
            </div>
          )}
        </div>
      </div>

      {/* --- DATOS DE PAGO STRIPE --- */}
      <div>
        <h3 className="text-lg font-semibold mb-3">Pago Seguro</h3>
        <div className="border p-3 rounded-md bg-white">
          <PaymentElement id="payment-element" />
        </div>
      </div>

      <button
        disabled={isLoading || !stripe || !elements}
        id="submit"
        className="w-full bg-green-600 text-white py-4 rounded-lg font-bold text-lg hover:bg-green-700 transition-colors mt-6 disabled:bg-gray-400 disabled:cursor-not-allowed shadow-lg"
      >
        <span>{isLoading ? "Procesando..." : `Pagar ${fmt(precioFinal)}`}</span>
      </button>

      <p className="text-xs text-stone-500 text-center leading-relaxed">
        Usamos tus datos para gestionar tu pedido. Consulta la{" "}
        <a href="/privacidad" className="underline">política de privacidad</a> y la{" "}
        <a href="/devoluciones" className="underline">política de devoluciones</a>.
      </p>

      {message && (
        <div className={`mt-4 p-3 rounded text-center text-sm ${message.includes("éxito") ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
          {message}
        </div>
      )}
    </form>
  );
}

const labelClass = "block text-sm font-medium text-stone-700";
const inputClass = "mt-1 w-full p-3 border rounded-md text-base font-normal focus:ring-2 focus:ring-green-500 outline-none";

// --- Componente principal ---
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

function CheckoutPageInner() {
  const [clientSecret, setClientSecret] = useState("");
  const [pricing, setPricing] = useState<Pricing | null>(null);
  const [loadError, setLoadError] = useState("");
  const { cart } = useCart();
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClientComponentClient();
  const [isUserChecked, setIsUserChecked] = useState(false);
  const [isGuest, setIsGuest] = useState(false);
  const [deliveryMethod, setDeliveryMethod] = useState<'shipping' | 'pickup'>('shipping');

  const discountCode = searchParams.get('code');
  const checkoutTracked = useRef(false); // Cambiar de envío a recogida recalcula el precio: se mide una vez

  useEffect(() => {
    // Si cambia algo (p. ej. de envío a recogida) antes de que llegue la respuesta, esa respuesta se
    // descarta: solo vale el pago de la última petición
    let stale = false;
    async function initCheckout() {
      const { data: { session } } = await supabase.auth.getSession();
      if (stale) return;
      setIsGuest(!session); // No hace falta cuenta para comprar
      if (cart.length === 0) { router.push('/productos'); return; }

      setIsUserChecked(true);

      try {
        setClientSecret("");
        setLoadError("");
        const res = await fetch('/api/create-payment-intent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: cart,
            deliveryMethod,
            discountCode: discountCode || null,
          }),
        });
        const data = await res.json();
        if (stale) return;
        if (!res.ok) {
          setLoadError(data?.error || "No se pudo preparar el pago. Inténtalo de nuevo.");
          return;
        }
        setPricing(data);
        setClientSecret(data.clientSecret);
        if (!checkoutTracked.current) {
          checkoutTracked.current = true;
          trackEcommerce('begin_checkout', {
            value: data.subtotal - data.discountAmount,
            ...(data.discountCode ? { coupon: data.discountCode } : {}),
            items: cart.map((item) => toItem({ ...item, price: data.unitPrices[item.id] ?? item.price }, item.quantity)),
          });
        }
      } catch (error) {
        if (stale) return;
        console.error("Error iniciando pago:", error);
        setLoadError("No se pudo preparar el pago. Revisa tu conexión e inténtalo de nuevo.");
      }
    }

    initCheckout();
    return () => { stale = true; };
  }, [cart, router, supabase, deliveryMethod, discountCode]);

  const options = {
    clientSecret,
    appearance: {
      theme: 'stripe' as const,
      variables: { colorPrimary: '#16a34a' }
    },
  };

  if (!isUserChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <p className="text-stone-600 animate-pulse">Cargando...</p>
      </div>
    );
  }

  return (
    <div className="bg-stone-50 min-h-screen py-10 px-4">
      <div className="container mx-auto max-w-md bg-white rounded-xl shadow-xl overflow-hidden">
        <div className="bg-stone-800 p-6 text-white text-center">
          <h1 className="text-2xl font-bold">Completar Pedido</h1>
          <p className="text-sm text-stone-300 mt-1">Finaliza tu compra de forma segura</p>
          {pricing?.discountCode && (
            <div className="mt-2 inline-flex items-center gap-1 bg-green-700 text-green-100 text-xs font-semibold px-3 py-1 rounded-full">
              🏷️ Código aplicado: {pricing.discountCode}
            </div>
          )}
          {discountCode && pricing && !pricing.discountCode && (
            <div className="mt-2 inline-flex items-center gap-1 bg-amber-100 text-amber-900 text-xs font-semibold px-3 py-1 rounded-full">
              ⚠️ El código {discountCode} no se ha aplicado{pricing.discountMessage ? `: ${pricing.discountMessage}` : '.'}
            </div>
          )}
        </div>

        {isGuest && (
          <p className="mx-6 mt-6 rounded-lg bg-stone-50 border border-stone-200 px-4 py-3 text-sm text-stone-600">
            Compras sin cuenta: te enviaremos la confirmación por email. Si compras con tu cuenta, el pedido suma para el Club Malaura.
          </p>
        )}

        {/* Selector método de envío */}
        <div className="p-6 pb-0">
          <h3 className="text-xs font-bold text-stone-500 mb-3 uppercase tracking-wider">Método de entrega</h3>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setDeliveryMethod('shipping')}
              className={`p-3 rounded-lg border-2 text-sm font-medium transition-all flex flex-col items-center justify-center gap-1
                ${deliveryMethod === 'shipping'
                  ? 'border-green-600 bg-green-50 text-green-700'
                  : 'border-stone-200 hover:border-stone-300 text-stone-600'
                }`}
            >
              <span className="text-xl">🚚</span>
              <span>Envío a Casa</span>
            </button>
            <button
              onClick={() => setDeliveryMethod('pickup')}
              className={`p-3 rounded-lg border-2 text-sm font-medium transition-all flex flex-col items-center justify-center gap-1
                ${deliveryMethod === 'pickup'
                  ? 'border-green-600 bg-green-50 text-green-700'
                  : 'border-stone-200 hover:border-stone-300 text-stone-600'
                }`}
            >
              <span className="text-xl">🏪</span>
              <span>Recogida</span>
              <span className="text-[10px] bg-green-200 text-green-800 px-2 py-0.5 rounded-full font-bold">GRATIS</span>
            </button>
          </div>
        </div>

        <div className="p-6 md:p-8 pt-4">
          {loadError ? (
            <div className="py-10 text-center text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4">
              ⚠️ {loadError}
            </div>
          ) : clientSecret && pricing ? (
            // key: Stripe no deja cambiar el clientSecret de un formulario ya montado; con otro pago, se monta de nuevo
            <Elements key={clientSecret} options={options} stripe={stripePromise}>
              <CheckoutForm
                deliveryMethod={deliveryMethod}
                pricing={pricing}
                clientSecret={clientSecret}
              />
            </Elements>
          ) : (
            <div className="flex flex-col items-center justify-center py-10">
              <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin mb-3"></div>
              <p className="text-sm text-stone-500">Calculando precio...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <p className="text-stone-600 animate-pulse">Cargando...</p>
      </div>
    }>
      <CheckoutPageInner />
    </Suspense>
  );
}
