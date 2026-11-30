// Business data and pure helpers for the landing page.
// Service model: a single "llave en mano" service — alta de medidor nuevo
// (instalación/pilar si hace falta + certificado DCI + trámite ante la distribuidora).
import { z } from "zod";

/** Set to true to add <meta name="robots" content="noindex"> to the landing. */
export const LANDING_NOINDEX = false;

export const BUSINESS = {
  name: "Lautaro Abraham",
  title: "Electricista Matriculado",
  matricula: "T3-47970",
  zone: "Zona Sur, Buenos Aires",
  phoneDisplay: "11 2880-3482",
  phoneHref: "tel:+5491128803482",
  whatsappNumber: "5491128803482",
} as const;

export type Review = {
  nombre: string;
  localidad: string;
  texto: string;
  estrellas: number;
};

// Agregar acá opiniones reales de clientes, con su permiso
export const reviews: Review[] = [
  {
    nombre: "Carolina",
    localidad: "Lomas de Zamora",
    texto:
      "Necesitaba el medidor para mi casa nueva y no sabía por dónde empezar. Me explicaron cada paso, me instalaron el pilar y se encargaron de todo el trámite. Muy ordenado.",
    estrellas: 5,
  },
  {
    nombre: "Martín",
    localidad: "Banfield",
    texto:
      "Ya tenía el pilar hecho y solo necesitaba el certificado. Les mandé las fotos por WhatsApp y me lo resolvieron sin tener que coordinar visita. Un trámite que pensé que iba a ser un dolor de cabeza.",
    estrellas: 5,
  },
  {
    nombre: "Julián",
    localidad: "Avellaneda",
    texto:
      "Abrí un local y necesitaba el medidor trifásico. Me asesoraron sobre qué conexión correspondía y me dejaron todo presentado. Respuesta rápida por WhatsApp.",
    estrellas: 5,
  },
  {
    nombre: "Sandra",
    localidad: "Quilmes",
    texto:
      "Me habían rechazado el trámite por un problema en el tablero. Lo corrigieron, volvieron a presentarlo y salió. Muy profesionales.",
    estrellas: 5,
  },
  {
    nombre: "Diego",
    localidad: "Temperley",
    texto:
      "Lo mejor es que te dicen claro qué incluye y cuánto tarda. El medidor lo colocaron esa misma semana.",
    estrellas: 5,
  },
];

export const ratingPromedio = 5.0;
export const cantidadOpiniones = 5;

// Pegar link de Google Business Profile
export const googleReviewsUrl =
  "https://www.google.com/maps/place/Electricista+Matriculado+-+Lautaro+Abraham/@-34.7406848,-58.3602822,15z/data=!4m8!3m7!1s0x62d0636d393b74cb:0x8970acd11a2694d8!8m2!3d-34.7213162!4d-58.4018246!9m1!1b1!16s%2Fg%2F11p2_kdp7l?entry=ttu&g_ep=EgoyMDI2MTEyMy4wIKXMDSoASAFQAw%3D%3D";
export const googleReviewWriteUrl = "";

/* ---------------- Landing variant (?tramite=) ---------------- */

export const VARIANTS = ["medidor", "dci", "pilar", "general"] as const;
export type Variant = (typeof VARIANTS)[number];

export function variantFromParam(param: string | undefined | null): Variant {
  if (param === "medidor" || param === "dci" || param === "pilar") return param;
  return "general";
}

/* ---------------- Validation ---------------- */

const pick = (message: string) => ({ errorMap: () => ({ message }) });

export const SITUACIONES = [
  "Ya tengo el pilar y la instalación",
  "Tengo que hacer el pilar o la instalación",
  "No sé",
] as const;

export const LOCALIDADES = [
  "Lomas de Zamora",
  "Banfield",
  "Temperley",
  "Lanús",
  "Avellaneda",
  "Quilmes",
  "Almirante Brown",
  "Esteban Echeverría",
  "Ezeiza",
  "Otra",
] as const;

export const TIPOS_LUGAR = ["Casa", "Comercio", "Obra nueva"] as const;
export const CONEXIONES = ["Monofásica", "Trifásica", "No sé"] as const;

const PLACE_PHRASES: Record<(typeof TIPOS_LUGAR)[number], string> = {
  Casa: "mi casa",
  Comercio: "mi comercio",
  "Obra nueva": "una obra nueva",
};

const SITUATION_PHRASES: Record<(typeof SITUACIONES)[number], string> = {
  "Ya tengo el pilar y la instalación": "Ya tengo el pilar y la instalación.",
  "Tengo que hacer el pilar o la instalación": "Tengo que hacer el pilar o la instalación.",
  "No sé": "No sé bien qué necesito.",
};

export const leadSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(2, "Ingresá tu nombre")
    .max(60, "El nombre es muy largo")
    .regex(/^[\p{L}\s.'-]+$/u, "Usá solo letras"),
  localidad: z.enum(LOCALIDADES, pick("Elegí una localidad")),
  tipoLugar: z.enum(TIPOS_LUGAR, pick("Elegí el tipo de lugar")),
  situacion: z.enum(SITUACIONES, pick("Elegí tu situación")),
  conexion: z.enum(CONEXIONES).or(z.literal("")).default(""),
});

export type LeadInput = z.infer<typeof leadSchema>;

export type Attribution = Partial<
  Record<"gclid" | "utm_source" | "utm_medium" | "utm_campaign" | "utm_term", string>
>;

/* ---------------- WhatsApp messages ---------------- */

/** Prefilled WhatsApp message after a form submission. */
export function buildLeadMessage(
  lead: Pick<LeadInput, "nombre" | "localidad" | "tipoLugar" | "situacion" | "conexion">,
): string {
  const situation = SITUATION_PHRASES[lead.situacion];
  const connection =
    lead.conexion === "Monofásica" || lead.conexion === "Trifásica"
      ? `La conexión es ${lead.conexion.toLowerCase()}.`
      : "";

  return [
    `Hola, soy ${lead.nombre.trim()}.`,
    `Quiero pedir un medidor nuevo para ${PLACE_PHRASES[lead.tipoLugar]} en ${lead.localidad}.`,
    situation,
    connection,
    "Te mando una foto a continuación.",
  ]
    .filter(Boolean)
    .join(" ");
}

/** Generic WhatsApp message for the header / floating / bottom-bar buttons. */
export function buildGenericMessage(): string {
  return "Hola, quiero iniciar el trámite de un medidor nuevo. Mi localidad es: ";
}

export function whatsappUrl(message: string): string {
  return `https://wa.me/${BUSINESS.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
