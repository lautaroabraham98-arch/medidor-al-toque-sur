import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import {
  buildLeadMessage,
  CONEXIONES,
  leadSchema,
  LOCALIDADES,
  SITUACIONES,
  TIPOS_LUGAR,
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

type Field = "nombre" | "whatsapp" | "localidad" | "tipoLugar" | "situacion" | "conexion";
type FieldErrors = Partial<Record<Field, string>>;

const ATTR_FIELDS = ["gclid", "utm_source", "utm_medium", "utm_campaign", "utm_term"] as const;
const FIELDS: Field[] = ["nombre", "whatsapp", "localidad", "tipoLugar", "situacion", "conexion"];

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
  const [nombre, setNombre] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [tipoLugar, setTipoLugar] = useState("");
  const [situacion, setSituacion] = useState("");
  const [conexion, setConexion] = useState("");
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
    const parsed = leadSchema.safeParse({
      nombre,
      whatsapp,
      localidad,
      tipoLugar,
      situacion,
      conexion,
    });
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
    const url = whatsappUrl(buildLeadMessage(parsed.data));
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
      <div>
        <label htmlFor="localidad" className={labelClass}>
          Localidad
        </label>
        <select
          id="localidad"
          name="localidad"
          className="field"
          value={localidad}
          onChange={(event) => {
            onLocalidadChange(event.target.value);
            clearError("localidad");
          }}
          aria-invalid={!!errors.localidad}
          aria-describedby={describedBy("localidad")}
        >
          <option value="" disabled>
            Elegí una localidad
          </option>
          {LOCALIDADES.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        {err("localidad")}
      </div>
      <div>
        <label htmlFor="tipoLugar" className={labelClass}>
          Tipo de lugar
        </label>
        <select
          id="tipoLugar"
          name="tipoLugar"
          className="field"
          value={tipoLugar}
          onChange={(event) => {
            setTipoLugar(event.target.value);
            clearError("tipoLugar");
          }}
          aria-invalid={!!errors.tipoLugar}
          aria-describedby={describedBy("tipoLugar")}
        >
          <option value="" disabled>
            Elegí una opción
          </option>
          {TIPOS_LUGAR.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        {err("tipoLugar")}
      </div>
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
        <label htmlFor="conexion" className={labelClass}>
          Conexión <span className="font-normal text-muted-foreground">(opcional)</span>
        </label>
        <select
          id="conexion"
          name="conexion"
          className="field"
          value={conexion}
          onChange={(event) => {
            setConexion(event.target.value);
            clearError("conexion");
          }}
          aria-invalid={!!errors.conexion}
          aria-describedby={describedBy("conexion")}
        >
          <option value="">Elegí una opción</option>
          {CONEXIONES.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        {err("conexion")}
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
        Después de enviar, adjuntá en el chat una foto de la pared o del pilar donde iría el
        medidor.
      </p>
    </form>
  );
}
