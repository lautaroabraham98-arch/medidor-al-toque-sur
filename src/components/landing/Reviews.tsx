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
    <section aria-labelledby="opiniones" className="py-12 md:py-16">
      <div className="mx-auto max-w-6xl px-4">
        <h2
          id="opiniones"
          className="text-2xl font-bold tracking-tight text-foreground md:text-3xl"
        >
          Opiniones de nuestros clientes
        </h2>

        {cantidadOpiniones > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <div
              role="img"
              aria-label={`${ratingPromedio.toFixed(1)} de 5 estrellas`}
              className="flex gap-1"
            >
              {Array.from({ length: 5 }, (_, star) => (
                <Star
                  key={star}
                  className="size-5 fill-current text-amber-700"
                  aria-hidden="true"
                />
              ))}
            </div>
            <p className="text-sm font-medium text-foreground">
              {ratingPromedio.toFixed(1)} · {cantidadOpiniones}{" "}
              {cantidadOpiniones === 1 ? "opinión" : "opiniones"} en Google
            </p>
          </div>
        )}

        {reviews.length > 0 && (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.map((review, index) => (
              <article
                key={`${review.nombre}-${review.localidad}-${index}`}
                className="rounded-2xl border border-border bg-card p-5 shadow-card"
              >
                <div
                  role="img"
                  aria-label={`${review.estrellas} de 5 estrellas`}
                  className="flex gap-1"
                >
                  {Array.from({ length: 5 }, (_, star) => (
                    <Star
                      key={star}
                      className={`size-4 ${
                        star < review.estrellas
                          ? "fill-current text-amber-700"
                          : "text-muted-foreground"
                      }`}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <p className="mt-3 text-[15px] leading-relaxed text-foreground">{review.texto}</p>
                <p className="mt-4 text-sm font-semibold text-foreground">
                  {review.nombre}{" "}
                  <span className="font-normal text-muted-foreground">· {review.localidad}</span>
                </p>
              </article>
            ))}
          </div>
        )}

        {(googleReviewsUrl || googleReviewWriteUrl) && (
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            {googleReviewsUrl && (
              <a
                href={googleReviewsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong"
              >
                Ver opiniones en Google
              </a>
            )}
            {googleReviewWriteUrl && (
              <a
                href={googleReviewWriteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-primary/30 bg-card px-5 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-background"
              >
                Dejar tu opinión
              </a>
            )}
          </div>
        )}

        <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
          Las opiniones corresponden a clientes reales y se publican con su autorización.
        </p>
      </div>
    </section>
  );
}
