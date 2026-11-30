import { Star } from "lucide-react";
import {
  cantidadOpiniones,
  googleReviewWriteUrl,
  googleReviewsUrl,
  ratingPromedio,
  reviews,
} from "@/lib/site";

export function Reviews() {
  return (
    <section aria-labelledby="opiniones" className="py-6 md:py-8">
      <div className="mx-auto max-w-6xl px-4">
        <h2 id="opiniones" className="text-xl font-bold tracking-tight text-foreground md:text-2xl">
          Opiniones de nuestros clientes
        </h2>

        {cantidadOpiniones > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <div
              role="img"
              aria-label={`${ratingPromedio.toFixed(1)} de 5 estrellas`}
              className="flex gap-1"
            >
              {Array.from({ length: 5 }, (_, star) => (
                <Star
                  key={star}
                  className="size-4 fill-current text-amber-700"
                  aria-hidden="true"
                />
              ))}
            </div>
            <p className="text-xs font-medium text-foreground sm:text-sm">
              {ratingPromedio.toFixed(1)} · {cantidadOpiniones}{" "}
              {cantidadOpiniones === 1 ? "opinión" : "opiniones"} en Google
            </p>
          </div>
        )}

        {reviews.length > 0 && (
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.map((review, index) => (
              <article
                key={`${review.nombre}-${review.localidad}-${index}`}
                className="rounded-xl border border-border bg-card p-4"
              >
                <div
                  role="img"
                  aria-label={`${review.estrellas} de 5 estrellas`}
                  className="flex gap-1"
                >
                  {Array.from({ length: 5 }, (_, star) => (
                    <Star
                      key={star}
                      className={`size-3.5 ${
                        star < review.estrellas
                          ? "fill-current text-amber-700"
                          : "text-muted-foreground"
                      }`}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <p className="mt-2 text-sm leading-snug text-foreground">{review.texto}</p>
                <p className="mt-2 text-xs font-semibold text-foreground">
                  {review.nombre}{" "}
                  <span className="font-normal text-muted-foreground">· {review.localidad}</span>
                </p>
              </article>
            ))}
          </div>
        )}

        {(googleReviewsUrl || googleReviewWriteUrl) && (
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            {googleReviewsUrl && (
              <a
                href={googleReviewsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong"
              >
                Ver opiniones en Google
              </a>
            )}
            {googleReviewWriteUrl && (
              <a
                href={googleReviewWriteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center justify-center rounded-lg border border-primary/30 bg-card px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-background"
              >
                Dejar tu opinión
              </a>
            )}
          </div>
        )}

        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          Las opiniones corresponden a clientes reales y se publican con su autorización.
        </p>
      </div>
    </section>
  );
}
