import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PhoneLink, WhatsAppLink } from "@/components/landing/contact";
import { initTracking } from "@/lib/tracking";

const GTM_SRC = "https://www.googletagmanager.com/gtm.js?id=GTM-M2JL8X7K";

describe("contact links tracking", () => {
  beforeEach(() => {
    document.head.replaceChildren();
    sessionStorage.clear();
    delete window.dataLayer;
    delete window.gtag;
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ country: "AR" }), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
      ),
    );
    Object.defineProperty(navigator, "globalPrivacyControl", {
      configurable: true,
      value: false,
    });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("tracks WhatsApp once through GTM and keeps the phone conversion", async () => {
    initTracking();
    render(
      <>
        <WhatsAppLink ubicacion="header" onClick={(event) => event.preventDefault()}>
          WhatsApp
        </WhatsAppLink>
        <PhoneLink ubicacion="footer" onClick={(event) => event.preventDefault()}>
          Llamar
        </PhoneLink>
      </>,
    );

    const whatsappLink = screen.getByRole("link", { name: "WhatsApp" });
    const phoneLink = screen.getByRole("link", { name: "Llamar" });
    expect(whatsappLink.getAttribute("href")).toContain("https://wa.me/5491128803482");
    expect(phoneLink.getAttribute("href")).toBe("tel:+5491128803482");

    fireEvent.click(whatsappLink);
    fireEvent.click(whatsappLink);
    fireEvent.click(phoneLink);

    await vi.waitFor(() =>
      expect(document.querySelectorAll(`script[src="${GTM_SRC}"]`)).toHaveLength(1),
    );

    const dataLayer = window.dataLayer ?? [];
    const leadEvents = dataLayer.filter(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        "event" in item &&
        (item.event === "lead_whatsapp_click" || item.event === "lead_phone_click"),
    );
    const gtagCommands = dataLayer.filter(
      (item): item is IArguments =>
        typeof item === "object" && item !== null && "callee" in item && "length" in item,
    );

    expect(leadEvents).toEqual([
      { event: "lead_whatsapp_click", placement: "header" },
      { event: "lead_phone_click", placement: "footer" },
    ]);
    expect(
      gtagCommands.filter((command) => command[0] === "event" && command[1] === "whatsapp_click"),
    ).toHaveLength(0);
    expect(
      gtagCommands.filter((command) => command[0] === "event" && command[1] === "phone_click"),
    ).toHaveLength(1);
    expect(
      gtagCommands.filter((command) => command[0] === "event" && command[1] === "conversion"),
    ).toHaveLength(1);
  });
});
