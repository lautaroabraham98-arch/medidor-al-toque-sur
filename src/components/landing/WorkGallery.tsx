import { useState } from "react";
import { X } from "lucide-react";
import { trabajos } from "@/data/trabajos";

export function WorkGallery() {
  const [selected, setSelected] = useState<(typeof trabajos)[number] | null>(null);

  if (trabajos.length === 0) return null;

  return (
    <section
      aria-labelledby="trabajos"
      className="border-t border-border bg-surface py-12 md:py-16"
    >
      <div className="mx-auto max-w-6xl px-4">
        <h2 id="trabajos" className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Trabajos reales en Zona Sur
        </h2>
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
          {trabajos.map((trabajo) => (
            <figure
              key={trabajo.imagen}
              className="overflow-hidden rounded-2xl border border-border bg-card shadow-card"
            >
              <button
                type="button"
                onClick={() => setSelected(trabajo)}
                className="block w-full text-left focus-visible:outline-offset-[-3px]"
                aria-label={`Ampliar foto: ${trabajo.descripcion}, ${trabajo.localidad}`}
              >
                <img
                  src={trabajo.imagen}
                  alt={trabajo.alt}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                />
              </button>
              <figcaption className="p-3 text-sm leading-snug text-foreground">
                <span className="block font-medium">{trabajo.descripcion}</span>
                <span className="mt-1 block text-muted-foreground">{trabajo.localidad}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Foto de ${selected.descripcion}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") setSelected(null);
          }}
        >
          <button
            type="button"
            autoFocus
            onClick={() => setSelected(null)}
            aria-label="Cerrar foto ampliada"
            className="absolute top-4 right-4 inline-flex size-11 items-center justify-center rounded-full bg-white text-slate-900"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
          <figure className="max-h-full max-w-5xl">
            <img
              src={selected.imagen}
              alt={selected.alt}
              className="max-h-[80vh] max-w-full rounded-xl object-contain"
            />
            <figcaption className="mt-3 text-center text-sm text-white">
              {selected.descripcion} · {selected.localidad}
            </figcaption>
          </figure>
        </div>
      )}
    </section>
  );
}
