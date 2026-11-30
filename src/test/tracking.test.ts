import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const GTM_SRC = "https://www.googletagmanager.com/gtm.js?id=GTM-M2JL8X7K";

function stubCountry(country: string | null) {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(JSON.stringify({ country }), {
      status: 200,
      headers: { "content-type": "application/json" },
    }),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("Google Tag Manager consent gate", () => {
  beforeEach(() => {
    vi.resetModules();
    document.head.replaceChildren();
    sessionStorage.clear();
    delete window.dataLayer;
    delete window.gtag;
    Object.defineProperty(navigator, "globalPrivacyControl", {
      configurable: true,
      value: false,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("loads the configured GTM container only after an allowed region resolves", async () => {
    const fetchMock = stubCountry("AR");
    const { initTracking } = await import("@/lib/tracking");

    initTracking();
    initTracking();

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/geo-country",
      expect.objectContaining({ cache: "no-store" }),
    );
    await vi.waitFor(() =>
      expect(document.querySelectorAll(`script[src="${GTM_SRC}"]`)).toHaveLength(1),
    );

    expect(window.dataLayer).toContainEqual(
      expect.objectContaining({ "gtm.start": expect.any(Number), event: "gtm.js" }),
    );
  });

  it("queues a privacy-safe lead event and suppresses a rapid duplicate click", async () => {
    stubCountry("AR");
    const { initTracking, trackLeadEvent } = await import("@/lib/tracking");

    initTracking();
    expect(trackLeadEvent("lead_whatsapp_click", "header")).toBe(true);
    expect(trackLeadEvent("lead_whatsapp_click", "header")).toBe(false);

    await vi.waitFor(() =>
      expect(document.querySelectorAll(`script[src="${GTM_SRC}"]`)).toHaveLength(1),
    );

    expect(
      window.dataLayer?.filter(
        (item) =>
          typeof item === "object" &&
          item !== null &&
          "event" in item &&
          item.event === "lead_whatsapp_click",
      ),
    ).toEqual([{ event: "lead_whatsapp_click", placement: "header" }]);
  });

  it("tracks form CTA clicks by placement without adding other parameters", async () => {
    stubCountry("AR");
    const { initTracking, trackLeadEvent } = await import("@/lib/tracking");

    initTracking();
    expect(trackLeadEvent("lead_form_cta_click", "cta_hero")).toBe(true);
    expect(trackLeadEvent("lead_form_cta_click", "cta_hero")).toBe(false);

    await vi.waitFor(() =>
      expect(document.querySelectorAll(`script[src="${GTM_SRC}"]`)).toHaveLength(1),
    );

    expect(
      window.dataLayer?.filter(
        (item) =>
          typeof item === "object" &&
          item !== null &&
          "event" in item &&
          item.event === "lead_form_cta_click",
      ),
    ).toEqual([{ event: "lead_form_cta_click", placement: "cta_hero" }]);
  });

  it("emits one lead_form_submit without replacing the existing Ads events", async () => {
    stubCountry("AR");
    const { initTracking, markPendingFormSubmission, trackPendingFormSubmission } =
      await import("@/lib/tracking");

    markPendingFormSubmission(
      { tramite: "general", localidad: "Banfield" },
      "https://wa.me/5491128803482",
    );
    trackPendingFormSubmission();
    trackPendingFormSubmission();
    initTracking();

    await vi.waitFor(() =>
      expect(document.querySelectorAll(`script[src="${GTM_SRC}"]`)).toHaveLength(1),
    );

    const dataLayer = window.dataLayer ?? [];
    const leadFormEvents = dataLayer.filter(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        "event" in item &&
        item.event === "lead_form_submit",
    );
    const gtagCommands = dataLayer.filter(
      (item): item is IArguments =>
        typeof item === "object" && item !== null && "callee" in item && "length" in item,
    );

    expect(leadFormEvents).toEqual([{ event: "lead_form_submit", placement: "formulario" }]);
    expect(
      gtagCommands.filter((command) => command[0] === "event" && command[1] === "form_submit"),
    ).toHaveLength(1);
    expect(
      gtagCommands.filter((command) => command[0] === "event" && command[1] === "conversion"),
    ).toHaveLength(1);
  });

  it("does not load GTM for regions requiring prior consent", async () => {
    stubCountry("ES");
    const { initTracking, trackLeadEvent } = await import("@/lib/tracking");

    initTracking();
    expect(trackLeadEvent("lead_phone_click", "footer")).toBe(true);
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(document.querySelector(`script[src="${GTM_SRC}"]`)).toBeNull();
    expect(window.dataLayer).toBeUndefined();
  });

  it("does not load GTM when the endpoint cannot determine the country", async () => {
    stubCountry(null);
    const { initTracking } = await import("@/lib/tracking");

    initTracking();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(document.querySelector(`script[src="${GTM_SRC}"]`)).toBeNull();
    expect(window.dataLayer).toBeUndefined();
  });

  it("does not load GTM when the geo endpoint is unavailable", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 503 }));
    vi.stubGlobal("fetch", fetchMock);
    const { initTracking } = await import("@/lib/tracking");

    initTracking();
    await vi.waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/geo-country",
        expect.objectContaining({ cache: "no-store" }),
      ),
    );
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(document.querySelector(`script[src="${GTM_SRC}"]`)).toBeNull();
    expect(window.dataLayer).toBeUndefined();
  });

  it("does not make the region request when Global Privacy Control is enabled", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    Object.defineProperty(navigator, "globalPrivacyControl", {
      configurable: true,
      value: true,
    });
    const { initTracking, trackLeadEvent } = await import("@/lib/tracking");

    initTracking();

    expect(fetchMock).not.toHaveBeenCalled();
    expect(trackLeadEvent("lead_phone_click", "footer")).toBe(false);
    expect(document.querySelector(`script[src="${GTM_SRC}"]`)).toBeNull();
  });
});
