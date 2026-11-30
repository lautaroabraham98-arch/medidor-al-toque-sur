import type { AnchorHTMLAttributes, ReactNode } from "react";
import { BUSINESS, buildGenericMessage, whatsappUrl, type Variant } from "@/lib/site";
import { trackConversion, trackLeadEvent, type LeadEventPlacement } from "@/lib/tracking";

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  children: ReactNode;
  ubicacion: LeadEventPlacement;
  variant?: Variant | undefined;
  localidad?: string | undefined;
};
type WhatsAppLinkProps = LinkProps & { href?: string | undefined };

export function WhatsAppLink({
  children,
  ubicacion,
  variant,
  localidad,
  href,
  onClick,
  ...rest
}: WhatsAppLinkProps) {
  return (
    <a
      href={href ?? whatsappUrl(buildGenericMessage())}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => {
        if (trackLeadEvent("lead_whatsapp_click", ubicacion)) {
          trackConversion("whatsapp_click", { tramite: variant, localidad, ubicacion });
        }
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}

export function PhoneLink({
  children,
  ubicacion,
  variant,
  localidad,
  onClick,
  ...rest
}: LinkProps) {
  return (
    <a
      href={BUSINESS.phoneHref}
      onClick={(e) => {
        if (trackLeadEvent("lead_phone_click", ubicacion)) {
          trackConversion("phone_click", { tramite: variant, localidad, ubicacion });
        }
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
