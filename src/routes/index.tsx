import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { Check, ChevronDown, FileText, MapPin, ShieldCheck, Zap } from "lucide-react";
import { LeadForm } from "@/components/landing/LeadForm";
import { Reviews } from "@/components/landing/Reviews";
import { WorkGallery } from "@/components/landing/WorkGallery";
import { MobileContactBar, SiteFooter, SiteHeader } from "@/components/landing/chrome";
import { WhatsAppLink } from "@/components/landing/contact";
import { WhatsAppIcon } from "@/components/landing/icons";
import { BUSINESS, LANDING_NOINDEX, variantFromParam } from "@/lib/site";
import { trackLeadEvent } from "@/lib/tracking";

const searchSchema = z.object({
  tramite: z.string().optional().catch(undefined),
});

const TITLE = "Alta de medidor de luz nuevo | Lautaro Abraham";
const DESCRIPTION =
  "Instalación, certificado DCI y trámite completo para solicitar un medidor nuevo ante Edesur. Zona Sur, GBA.";

export const Route = createFileRoute("/")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { name: "robots", content: LANDING_NOINDEX ? "noindex, nofollow" : "index, follow" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "es_AR" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: Landing,
});

const STEPS = [
  {
    title: "Iniciás el trámite",
    text: "Completás el formulario o nos escribís por WhatsApp.",
  },
  {
    title: "Revisamos tu caso",
    text: "Con fotos o con una visita, vemos si hace falta instalar o adecuar el pilar, la caja o el tablero.",
  },
  {
    title: "Instalación",
    text: "Dejamos todo bajo norma y listo para el certificado (si ya la tenés hecha, este paso se omite).",
  },
  {
    title: "Certificado DCI",
    text: "Lo revisa y lo firma un electricista matriculado.",
  },
  {
    title: "Solicitud del medidor",
    text: "Presentamos el pedido ante la distribuidora.",
  },
  {
    title: "Colocación del medidor",
    text: "La distribuidora lo instala, generalmente en 7 días.",
  },
];

const HERO_TIMELINE = [
  "Hoy: visita sin cargo",
  "En 2 días: certificado DCI firmado",
  "7 días después: medidor colocado por la distribuidora",
];

const CASES = [
  {
    icon: Zap,
    title: "No tengo nada instalado",
    text: "Hacemos la instalación, el certificado y la solicitud del medidor.",
  },
  {
    icon: ShieldCheck,
    title: "Ya tengo el pilar o la instalación",
    text: "Revisamos tu instalación, firmamos el certificado y pedimos el medidor. Si está en condiciones, se puede hacer con fotos, sin visita.",
  },
  {
    icon: MapPin,
    title: "No sé qué necesito",
    text: "Mandanos una foto del lugar y te decimos qué corresponde.",
  },
];

const DOCUMENTS = [
  "DNI y CUIL del titular",
  "Título de propiedad o comprobante de tenencia",
  "Dirección exacta, con altura y entre calles",
  "Fotos del frente y del lugar donde va el medidor",
  "Cantidad de medidores que ya existen en el domicilio",
  "Declaración jurada de domicilio (te la enviamos para firmar)",
];

const FAQS = [
  {
    q: "¿Qué es el certificado DCI y por qué lo piden?",
    a: "Es la Declaración de Conformidad de Instalación: un documento firmado por un electricista matriculado que acredita que tu instalación cumple la norma de seguridad. Lo solicitan para el alta de un medidor nuevo.",
  },
  {
    q: "¿Qué papeles necesito?",
    a: "DNI del titular y algo que acredite la tenencia del inmueble (escritura, boleto o contrato de alquiler). Si no tenés ninguno, existe una declaración jurada de domicilio y te decimos cómo se hace.",
  },
  {
    q: "¿Monofásico o trifásico? ¿Cuál necesito?",
    a: "Depende de la potencia que vas a usar; lo definimos juntos en el presupuesto.",
  },
  {
    q: "No tengo pilar o el que tengo está viejo, ¿qué hago?",
    a: "Lo hacemos o lo adecuamos nosotros, dentro del mismo trabajo.",
  },
  {
    q: "¿Puedo pedir más de un medidor?",
    a: "Sí, consultanos e indicá cuántos medidores necesitás.",
  },
  {
    q: "¿Trabajan en mi zona?",
    a: "Trabajamos en Lomas de Zamora, Banfield, Temperley, Lanús, Avellaneda, Quilmes, Almirante Brown, Esteban Echeverría y Ezeiza. Si no ves tu localidad, consultanos.",
  },
  {
    q: "¿Qué pasa si la distribuidora observa el trámite?",
    a: "Lo corregimos y volvemos a presentar.",
  },
  {
    q: "¿Ustedes son la distribuidora?",
    a: "No. Es un servicio independiente de electricista matriculado.",
  },
  {
    q: "¿Cuánto cuesta el trámite?",
    a: "El valor depende de si necesitás instalación, de si la conexión es monofásica o trifásica y de si es una casa o un comercio. Te pasamos el presupuesto por escrito, con todo lo que incluye.",
  },
  {
    q: "¿Qué incluye?",
    a: "La instalación (si hace falta), el certificado DCI firmado, la solicitud del medidor y las boletas del trámite.",
  },
  {
    q: "¿Cuánto tarda?",
    a: "El certificado queda firmado en aproximadamente 2 días desde que iniciamos el trámite. Después, la distribuidora tiene hasta 15 días hábiles para instalar el medidor, y generalmente lo hace en una semana.",
  },
  {
    q: "¿Tienen que ir a mi domicilio?",
    a: "Si ya tenés el pilar en condiciones, lo revisamos con fotos y video. Si hay que instalar o adecuar algo, hacemos una visita. La visita no tiene costo.",
  },
  {
    q: "¿Cómo se paga?",
    a: "Se abona un anticipo del 50% para iniciar y el resto cuando el certificado está firmado. También se puede pagar en cuotas.",
  },
  {
    q: "¿Qué pasa si la distribuidora rechaza el trámite?",
    a: "Corregimos lo que haga falta y volvemos a presentarlo, sin costo adicional.",
  },
  {
    q: "¿Qué diferencia hay entre conexión monofásica y trifásica?",
    a: "La monofásica es la habitual en casas y departamentos. La trifásica se usa en comercios, locales o instalaciones con motores o mayor consumo. Si no sabés cuál tenés, una foto de tu tablero alcanza.",
  },
  {
    q: "¿Sirve para comercios y obras nuevas?",
    a: "Sí, hacemos el trámite para casas, comercios y obras nuevas.",
  },
];

function Landing() {
  const search = Route.useSearch();
  const variant = variantFromParam(search.tramite);
  const [localidad, setLocalidad] = useState("");

  function goToForm(placement: "cta_hero" | "cta_final") {
    trackLeadEvent("lead_form_cta_click", placement);
    document.getElementById("formulario")?.scrollIntoView({ behavior: "smooth", block: "start" });
    document.getElementById("situacion")?.focus({ preventScroll: true });
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader variant={variant} localidad={localidad} />

      <main>
        <section className="relative border-b border-border bg-surface pt-14 pb-8 md:pt-16 md:pb-10 lg:pt-28 lg:pb-16">
          <div className="relative z-10 mx-auto max-w-6xl px-3 lg:px-4 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:items-center lg:gap-14">
            <div className="max-w-3xl">
              <p className="text-sm font-semibold tracking-wide text-primary">
                Trámite de medidor nuevo · Zona Sur, GBA
              </p>
              <h1 className="mt-2 max-w-2xl text-2xl leading-tight font-bold tracking-tight text-slate-900 sm:text-3xl md:text-4xl lg:mt-3 lg:text-[2.75rem] lg:text-foreground">
                Alta de medidor de luz nuevo: instalación, certificado DCI y trámite completo
              </h1>
              <p className="mt-2 max-w-2xl text-base leading-relaxed text-slate-700 md:text-lg lg:mt-4 lg:text-muted-foreground">
                Nos ocupamos de todo el proceso ante la distribuidora (Edesur), desde la instalación
                hasta la solicitud del medidor. Zona Sur, GBA.
              </p>
              <button
                type="button"
                onClick={() => goToForm("cta_hero")}
                className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong lg:hidden"
              >
                Iniciar mi trámite
              </button>
              <img
                src="/images/trabajos/06-pilar-ladrillo-hero.jpg"
                alt="Pilar de medidor terminado en Zona Sur"
                fetchPriority="high"
                className="mx-auto mt-4 aspect-[16/10] w-4/5 max-w-[360px] rounded-2xl object-cover object-center shadow-sm lg:hidden"
              />
              <div className="relative mt-4 lg:hidden">
                <div
                  aria-hidden="true"
                  className="absolute top-1.5 right-[16.666%] left-[16.666%] h-px bg-border"
                />
                <ol className="grid grid-cols-3 gap-1">
                  <li className="flex flex-col items-center text-center">
                    <span
                      className="z-10 size-3 rounded-full bg-primary ring-2 ring-surface"
                      aria-hidden="true"
                    />
                    <strong className="mt-1 text-xs leading-tight text-slate-900">Hoy</strong>
                    <span className="text-xs leading-tight text-slate-700">visita sin cargo</span>
                  </li>
                  <li className="flex flex-col items-center text-center">
                    <span
                      className="z-10 size-3 rounded-full bg-primary ring-2 ring-surface"
                      aria-hidden="true"
                    />
                    <strong className="mt-1 text-xs leading-tight text-slate-900">En 2 días</strong>
                    <span className="text-xs leading-tight text-slate-700">
                      certificado DCI firmado
                    </span>
                  </li>
                  <li className="flex flex-col items-center text-center">
                    <span
                      className="z-10 size-3 rounded-full bg-primary ring-2 ring-surface"
                      aria-hidden="true"
                    />
                    <strong className="mt-1 text-xs leading-tight text-slate-900">
                      7 días después
                    </strong>
                    <span className="text-xs leading-tight text-slate-700">
                      medidor colocado por la distribuidora
                    </span>
                  </li>
                </ol>
              </div>
              <button
                type="button"
                onClick={() => goToForm("cta_hero")}
                className="mt-6 hidden h-12 items-center justify-center rounded-xl bg-primary px-6 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary-strong lg:inline-flex"
              >
                Iniciar mi trámite
              </button>
              <ul className="mt-4 grid gap-2.5 text-xs text-slate-900 sm:grid-cols-1 lg:mt-6 lg:gap-3 lg:text-sm lg:text-foreground">
                {[
                  "Instalación bajo norma",
                  "Certificado DCI firmado por electricista matriculado",
                  "Solicitud ante la distribuidora",
                  "Visita sin cargo",
                ].map((text) => (
                  <li key={text} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                    {text}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-slate-700 lg:mt-5 lg:text-sm lg:text-muted-foreground">
                {BUSINESS.name} · Electricista matriculado {BUSINESS.matricula}
              </p>
            </div>
            <aside className="relative mx-auto hidden w-full max-w-[25rem] lg:block">
              <img
                src="/images/trabajos/06-pilar-ladrillo-hero.jpg"
                alt="Pilar de medidor terminado en Zona Sur"
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
              <div className="absolute -bottom-6 -left-5 w-[min(22rem,calc(100%+1.25rem))] rounded-2xl bg-white p-5 shadow-card">
                <h2 className="text-lg font-bold tracking-tight text-foreground">
                  Así avanza tu trámite
                </h2>
                <ol className="relative mt-4 space-y-3 before:absolute before:top-2 before:bottom-2 before:left-[5px] before:w-px before:bg-border">
                  {HERO_TIMELINE.map((item) => (
                    <li key={item} className="relative flex items-start gap-3">
                      <span
                        className="mt-1 size-3 shrink-0 rounded-full bg-primary ring-4 ring-white"
                        aria-hidden="true"
                      />
                      <span className="text-sm leading-relaxed text-foreground">{item}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </aside>
          </div>
        </section>

        <WorkGallery />

        <div
          id="formulario"
          className="scroll-mt-24 rounded-2xl border border-border bg-card p-5 shadow-card sm:p-7"
        >
          <LeadForm variant={variant} localidad={localidad} onLocalidadChange={setLocalidad} />
        </div>

        <Reviews />

        <section aria-labelledby="etapas" className="py-12 md:py-16">
          <div className="mx-auto max-w-6xl px-4">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-primary">Proceso</p>
              <h2 id="etapas" className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">
                Etapas del trámite
              </h2>
            </div>
            <ol className="mt-8 grid gap-0 sm:grid-cols-2 lg:grid-cols-3">
              {STEPS.map(({ title, text }, index) => (
                <li key={title} className="flex gap-4 border-t border-border py-5 sm:px-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-bold text-primary">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="font-semibold text-foreground">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section
          aria-labelledby="casos"
          className="border-y border-border bg-surface py-12 md:py-16"
        >
          <div className="mx-auto max-w-6xl px-4">
            <p className="text-sm font-semibold text-primary">Orientación</p>
            <h2 id="casos" className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">
              Qué tipo de caso es el tuyo
            </h2>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {CASES.map(({ icon: Icon, title, text }) => (
                <article key={title} className="rounded-xl border border-border bg-card p-5">
                  <Icon className="size-5 text-primary" aria-hidden="true" />
                  <h3 className="mt-3 font-semibold text-foreground">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section aria-labelledby="documentacion" className="py-12 md:py-16">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 md:grid-cols-[0.7fr_1fr] md:gap-16">
            <div>
              <FileText className="size-6 text-primary" aria-hidden="true" />
              <h2 id="documentacion" className="mt-3 text-2xl font-bold tracking-tight md:text-3xl">
                Documentación necesaria
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Reuní estos datos para que podamos revisar y presentar la solicitud.
              </p>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {DOCUMENTS.map((document) => (
                <li key={document} className="flex gap-3 rounded-lg border border-border p-4">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  <span className="text-sm leading-relaxed text-foreground">{document}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="faq" className="border-t border-border bg-surface py-12 md:py-16">
          <div className="mx-auto max-w-3xl px-4">
            <h2 id="faq" className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
              Preguntas frecuentes
            </h2>
            <div className="mt-6 space-y-3">
              {FAQS.map(({ q, a }) => (
                <details
                  key={q}
                  className="faq-item group rounded-xl border border-border bg-card shadow-card"
                >
                  <summary className="flex cursor-pointer items-center justify-between gap-4 p-4 text-[15px] font-semibold text-foreground md:p-5">
                    {q}
                    <ChevronDown
                      className="faq-chevron size-5 shrink-0 text-primary transition-transform"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="faq-body px-4 pb-4 text-[15px] leading-relaxed text-muted-foreground md:px-5 md:pb-5">
                    {a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 py-12 md:py-16">
          <div className="mx-auto max-w-6xl rounded-2xl border border-border bg-secondary px-6 py-9 md:flex md:items-center md:justify-between md:gap-8 md:px-10">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                Iniciá el trámite de tu medidor
              </h2>
              <p className="mt-2 text-[15px] text-muted-foreground">
                Dejanos tus datos o escribinos directo y te contamos cómo seguir.
              </p>
            </div>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row md:mt-0">
              <button
                type="button"
                onClick={() => goToForm("cta_final")}
                className="inline-flex h-12 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong"
              >
                Iniciar mi trámite
              </button>
              <WhatsAppLink
                ubicacion="cta_final"
                variant={variant}
                localidad={localidad}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-primary/25 bg-card px-5 text-sm font-semibold text-primary transition-colors hover:bg-background"
              >
                <WhatsAppIcon className="size-5" />
                Hablar por WhatsApp
              </WhatsAppLink>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter variant={variant} localidad={localidad} />
      <MobileContactBar variant={variant} localidad={localidad} />
    </div>
  );
}
