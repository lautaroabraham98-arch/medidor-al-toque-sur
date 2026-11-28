import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import {
  buildLeadMessage,
  leadSchema,
  SITUACIONES,
  whatsappUrl,
  type Attribution,
  type Variant,
} from "@/lib/site";
import { captureAttribution, markPendingFormSubmission } from "@/lib/tracking";

type Props = {
  variant: Variant;
  localidad: string;
  onLocalidadChange: (value: string) => void;
};

type Field = "situacion" | "localidad" | "nombre" | "whatsapp";
type FieldErrors = Partial<Record<Field, string>>;

const ATTR_FIELDS = ["gclid", "utm_source", "utm_medium", "utm_campaign", "utm_term"] as const;
const FIELDS: Field[] = ["situacion", "localidad", "nombre", "whatsapp"];

function collectErrors(issues: { path: (string | number)[]; message: string }[]): FieldErrors {
  const next: FieldErrors = {};
  for (const issue of issues) {
    const key = issue.path[0] as Field;
    if (!next[key]) next[key] = issue.message;
  }
  return next;
}

export function LeadForm({ variant, localidad, onLocalidadChange }: Props) {
  const navigate = useNavigate();
  const [situacion, setSituacion] = useState("");
  const [nombre, setNombre] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [attribution, setAttribution] = useState<Attribution>({});
  const formRef = useRef<HTMLFormElement>(null);
  const submittedRef = useRef(false);

  useEffect(() => {
    setAttribution(captureAttribution());
  }, []);

  function clearError(field: Field) {
    setErrors((previous) => (previous[field] ? { ...previous, [field]: undefined } : previous));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = leadSchema.safeParse({ situacion, localidad, nombre, whatsapp });
    if (!parsed.success) {
      const next = collectErrors(parsed.error.issues);
      setErrors(next);
      const first = FIELDS.find((field) => next[field]);
      if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (submittedRef.current) return;
    submittedRef.current = true;

    setErrors({});
    const url = whatsappUrl(buildLeadMessage(parsed.data.localidad));
    markPendingFormSubmission({ tramite: variant, localidad: parsed.data.localidad }, url);
    window.open(url, "_blank", "noopener,noreferrer");
    await navigate({ to: "/gracias" });
  }

  const err = (field: Field) =>
    errors[field] ? (
      <p id={`${field}-error`} className="mt-1 text-xs font-medium text-destructive">
        {errors[field]}
      </p>
    ) : null;
  const labelClass = "mb-1 block text-sm font-semibold text-foreground";
  const describedBy = (field: Field) => (errors[field] ? `${field}-error` : undefined);

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      aria-label="Iniciar trámite de medidor nuevo"
      className="space-y-4"
    >
      {ATTR_FIELDS.map((key) => (
        <input key={key} type="hidden" name={key} value={attribution[key] ?? ""} />
      ))}

      <h2 className="text-xl font-bold tracking-tight text-foreground">Iniciá tu trámite</h2>
      <div>
        <label htmlFor="situacion" className={labelClass}>
          Situación
        </label>
        <select
          id="situacion"
          name="situacion"
          className="field"
          value={situacion}
          onChange={(event) => {
            setSituacion(event.target.value);
            clearError("situacion");
          }}
          aria-invalid={!!errors.situacion}
          aria-describedby={describedBy("situacion")}
        >
          <option value="" disabled>
            Elegí una opción
          </option>
          {SITUACIONES.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        {err("situacion")}
      </div>
      <div>
        <label htmlFor="localidad" className={labelClass}>
          Localidad
        </label>
        <input
          id="localidad"
          name="localidad"
          type="text"
          autoComplete="address-level2"
          maxLength={80}
          placeholder="Ej.: Lomas de Zamora"
          className="field"
          value={localidad}
          onChange={(event) => {
            onLocalidadChange(event.target.value);
            clearError("localidad");
          }}
          aria-invalid={!!errors.localidad}
          aria-describedby={describedBy("localidad")}
        />
        {err("localidad")}
      </div>
      <div>
        <label htmlFor="nombre" className={labelClass}>
          Nombre
        </label>
        <input
          id="nombre"
          name="nombre"
          type="text"
          autoComplete="given-name"
          maxLength={60}
          placeholder="Tu nombre"
          className="field"
          value={nombre}
          onChange={(event) => {
            setNombre(event.target.value);
            clearError("nombre");
          }}
          aria-invalid={!!errors.nombre}
          aria-describedby={describedBy("nombre")}
        />
        {err("nombre")}
      </div>
      <div>
        <label htmlFor="whatsapp" className={labelClass}>
          WhatsApp
        </label>
        <input
          id="whatsapp"
          name="whatsapp"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          maxLength={25}
          placeholder="11 2345-6789"
          className="field"
          value={whatsapp}
          onChange={(event) => {
            setWhatsapp(event.target.value);
            clearError("whatsapp");
          }}
          aria-invalid={!!errors.whatsapp}
          aria-describedby={describedBy("whatsapp")}
        />
        {err("whatsapp")}
      </div>
      <button
        type="submit"
        className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary-strong"
      >
        Iniciar mi trámite
        <ArrowRight
          className="size-5 transition-transform group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </button>
      <p className="text-center text-xs leading-relaxed text-muted-foreground">
        Usamos tus datos solo para contactarte por este trámite.
      </p>
    </form>
  );
}
