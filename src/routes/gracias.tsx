import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { MobileContactBar, SiteFooter, SiteHeader } from "@/components/landing/chrome";
import { WhatsAppLink } from "@/components/landing/contact";
import { WhatsAppIcon } from "@/components/landing/icons";
import { takePendingFormWhatsAppUrl, trackPendingFormSubmission } from "@/lib/tracking";

export const Route = createFileRoute("/gracias")({
  head: () => ({
    meta: [
      { title: "Solicitud recibida | Lautaro Abraham" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Gracias,
});

function Gracias() {
  const [whatsappHref, setWhatsAppHref] = useState<string>();

  useEffect(() => {
    trackPendingFormSubmission();
    const pendingUrl = takePendingFormWhatsAppUrl();
    if (pendingUrl) setWhatsAppHref(pendingUrl);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader variant="general" />
      <main className="flex min-h-[70vh] items-center justify-center px-4 pt-20 pb-12">
        <section className="w-full max-w-xl rounded-2xl border border-border bg-card p-6 text-center shadow-card sm:p-10">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-success-soft">
            <CheckCircle2 className="size-8 text-success" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            ¡Listo! Te escribimos por WhatsApp
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
            Se abrió WhatsApp con tu mensaje listo para enviar.
          </p>
          <WhatsAppLink
            ubicacion="gracias"
            variant="general"
            href={whatsappHref}
            className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-whatsapp px-5 text-base font-semibold text-whatsapp-foreground transition-colors hover:bg-whatsapp-strong"
          >
            <WhatsAppIcon className="size-5" />
            Abrir WhatsApp
          </WhatsAppLink>
          <Link
            to="/"
            className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-xl border border-input bg-card px-5 text-base font-semibold text-primary transition-colors hover:bg-secondary"
          >
            Volver al inicio
          </Link>
        </section>
      </main>
      <SiteFooter />
      <MobileContactBar />
    </div>
  );
}
