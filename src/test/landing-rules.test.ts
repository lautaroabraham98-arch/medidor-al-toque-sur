import { describe, expect, it } from "vitest";
import {
  BUSINESS,
  buildGenericMessage,
  buildLeadMessage,
  leadSchema,
  normalizeArPhone,
  SITUACIONES,
  variantFromParam,
  whatsappUrl,
} from "@/lib/site";

describe("Argentine WhatsApp validation", () => {
  it("accepts common local formats", () => {
    expect(normalizeArPhone("11 2345-6789")).toBe("1123456789");
    expect(normalizeArPhone("+54 9 11 2345 6789")).toBe("1123456789");
    expect(normalizeArPhone("011 15 2345-6789")).toBe("1123456789");
    expect(normalizeArPhone("221 15 123-4567")).toBe("2211234567");
  });
  it("rejects incomplete or foreign numbers", () => {
    expect(normalizeArPhone("2345-6789")).toBeNull();
    expect(normalizeArPhone("15 2345 6789")).toBeNull();
    expect(normalizeArPhone("+1 415 555 0100")).toBeNull();
  });
});

describe("new meter lead form", () => {
  const validLead = {
    situacion: SITUACIONES[0],
    localidad: "Lomas de Zamora",
    nombre: "Ana",
    whatsapp: "11 2345 6789",
  };

  it("accepts the four requested fields and rejects missing contact details", () => {
    expect(leadSchema.safeParse(validLead).success).toBe(true);
    expect(leadSchema.safeParse({ ...validLead, situacion: "" }).success).toBe(false);
    expect(leadSchema.safeParse({ ...validLead, whatsapp: "" }).success).toBe(false);
  });

  it("offers the requested situations", () => {
    expect(SITUACIONES).toEqual([
      "No tengo pilar ni instalación",
      "Ya tengo la instalación hecha",
      "No sé qué necesito",
    ]);
  });
});

describe("contact links and prefilled WhatsApp message", () => {
  it("uses only the requested phone number", () => {
    expect(BUSINESS.phoneDisplay).toBe("11 2880-3482");
    expect(BUSINESS.phoneHref).toBe("tel:+541128803482");
    expect(whatsappUrl("consulta")).toBe("https://wa.me/5491128803482?text=consulta");
  });

  it("uses the exact requested lead message", () => {
    expect(buildLeadMessage("  Quilmes  ")).toBe(
      "Hola, quiero iniciar el trámite de un medidor nuevo. Mi localidad es: Quilmes",
    );
    expect(buildGenericMessage()).toBe(
      "Hola, quiero iniciar el trámite de un medidor nuevo. Mi localidad es: ",
    );
    expect(whatsappUrl(buildLeadMessage("Lanús"))).toContain("https://wa.me/5491128803482?text=");
  });

  it("uses a safe fallback for unknown trámite variants", () => {
    expect(variantFromParam("xyz")).toBe("general");
  });
});
