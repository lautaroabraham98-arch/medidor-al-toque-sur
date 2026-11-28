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
  phoneHref: "tel:+541128803482",
  whatsappNumber: "5491128803482",
} as const;

/* ---------------- Landing variant (?tramite=) ---------------- */

export const VARIANTS = ["medidor", "dci", "pilar", "general"] as const;
export type Variant = (typeof VARIANTS)[number];

export function variantFromParam(param: string | undefined | null): Variant {
  if (param === "medidor" || param === "dci" || param === "pilar") return param;
  return "general";
}

/* ---------------- Validation ---------------- */

/**
 * Normalizes an Argentine mobile/landline number to its 10-digit national form
 * (area code + subscriber, without 0 / 15 / +54 9). Returns null when invalid.
 * Accepts e.g. "11 2345-6789", "+54 9 11 2345 6789", "011 15 2345-6789".
 */
export function normalizeArPhone(input: string): string | null {
  let d = input.replace(/\D/g, "");
  if (d.startsWith("54")) d = d.slice(2);
  if (d.startsWith("9") && d.length === 11) d = d.slice(1);
  if (d.startsWith("0")) d = d.slice(1);
  if (d.length === 12) {
    // Remove the mobile "15" prefix that follows a 2–4 digit area code.
    for (const areaLen of [2, 3, 4]) {
      if (d.slice(areaLen, areaLen + 2) === "15") {
        d = d.slice(0, areaLen) + d.slice(areaLen + 2);
        break;
      }
    }
  }
  if (d.length !== 10) return null;
  if (!/^[1-3]/.test(d) || d.startsWith("15")) return null;
  return d;
}

const pick = (message: string) => ({ errorMap: () => ({ message }) });

export const SITUACIONES = [
  "No tengo pilar ni instalación",
  "Ya tengo la instalación hecha",
  "No sé qué necesito",
] as const;

export const leadSchema = z.object({
  situacion: z.enum(SITUACIONES, pick("Elegí tu situación")),
  localidad: z.string().trim().min(2, "Ingresá tu localidad").max(80, "La localidad es muy larga"),
  nombre: z
    .string()
    .trim()
    .min(2, "Ingresá tu nombre")
    .max(60, "El nombre es muy largo")
    .regex(/^[\p{L}\s.'-]+$/u, "Usá solo letras"),
  whatsapp: z
    .string()
    .trim()
    .max(25, "Número demasiado largo")
    .refine((v) => normalizeArPhone(v) !== null, "Ingresá un WhatsApp válido (ej: 11 2345-6789)"),
});

export type LeadInput = z.infer<typeof leadSchema>;

export type Attribution = Partial<
  Record<"gclid" | "utm_source" | "utm_medium" | "utm_campaign" | "utm_term", string>
>;

/* ---------------- WhatsApp messages ---------------- */

/** Prefilled WhatsApp message after a form submission. */
export function buildLeadMessage(localidad: string): string {
  return `Hola, quiero iniciar el trámite de un medidor nuevo. Mi localidad es: ${localidad.trim()}`;
}

/** Generic WhatsApp message for the header / floating / bottom-bar buttons. */
export function buildGenericMessage(): string {
  return buildLeadMessage("");
}

export function whatsappUrl(message: string): string {
  return `https://wa.me/${BUSINESS.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
