import { describe, expect, it } from "vitest";
import {
  BUSINESS,
  buildGenericMessage,
  buildLeadMessage,
  CONEXIONES,
  leadSchema,
  LOCALIDADES,
  normalizeArPhone,
  SITUACIONES,
  TIPOS_LUGAR,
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
    nombre: "Ana",
    whatsapp: "11 2345 6789",
    localidad: "Lomas de Zamora",
    tipoLugar: "Casa",
    situacion: SITUACIONES[0],
    conexion: "",
  };

  it("accepts required fields and allows an omitted optional connection", () => {
    expect(leadSchema.safeParse(validLead).success).toBe(true);
    expect(leadSchema.safeParse({ ...validLead, conexion: undefined }).success).toBe(true);
    expect(leadSchema.safeParse({ ...validLead, tipoLugar: "" }).success).toBe(false);
    expect(leadSchema.safeParse({ ...validLead, localidad: "Otra localidad" }).success).toBe(false);
    expect(leadSchema.safeParse({ ...validLead, situacion: "" }).success).toBe(false);
    expect(leadSchema.safeParse({ ...validLead, nombre: "" }).success).toBe(false);
    expect(leadSchema.safeParse({ ...validLead, whatsapp: "" }).success).toBe(false);
  });

  it("offers the requested ordered choices", () => {
    expect(LOCALIDADES).toEqual([
      "Lomas de Zamora",
      "Banfield",
      "Temperley",
      "Lanús",
      "Avellaneda",
      "Quilmes",
      "Almirante Brown",
      "Esteban Echeverría",
      "Ezeiza",
      "Otra",
    ]);
    expect(TIPOS_LUGAR).toEqual(["Casa", "Comercio", "Obra nueva"]);
    expect(SITUACIONES).toEqual([
      "Ya tengo el pilar y la instalación",
      "Tengo que hacer el pilar o la instalación",
      "No sé",
    ]);
    expect(CONEXIONES).toEqual(["Monofásica", "Trifásica", "No sé"]);
  });
});

describe("contact links and prefilled WhatsApp message", () => {
  it("uses only the requested phone number", () => {
    expect(BUSINESS.phoneDisplay).toBe("11 2880-3482");
    expect(BUSINESS.phoneHref).toBe("tel:+541128803482");
    expect(whatsappUrl("consulta")).toBe("https://wa.me/5491128803482?text=consulta");
  });

  it("uses the exact requested lead message", () => {
    const message = buildLeadMessage({
      nombre: "Juan",
      localidad: "Banfield",
      tipoLugar: "Casa",
      situacion: "Ya tengo el pilar y la instalación",
      conexion: "Monofásica",
    });
    expect(message).toBe(
      "Hola, soy Juan. Quiero pedir un medidor nuevo para mi casa en Banfield. Ya tengo el pilar y la instalación. La conexión es monofásica. Te mando una foto a continuación.",
    );
    expect(buildGenericMessage()).toBe(
      "Hola, quiero iniciar el trámite de un medidor nuevo. Mi localidad es: ",
    );
    expect(whatsappUrl(message)).toBe(
      `https://wa.me/5491128803482?text=${encodeURIComponent(message)}`,
    );
  });

  it("omits a connection sentence for blank or unknown connection", () => {
    const lead = {
      nombre: "Ana",
      localidad: "Quilmes",
      tipoLugar: "Comercio" as const,
      situacion: "Tengo que hacer el pilar o la instalación" as const,
    };
    const message = buildLeadMessage({ ...lead, conexion: "No sé" });
    expect(message).toBe(
      "Hola, soy Ana. Quiero pedir un medidor nuevo para mi comercio en Quilmes. Tengo que hacer el pilar o la instalación. Te mando una foto a continuación.",
    );
    expect(buildLeadMessage({ ...lead, conexion: "" })).not.toContain("La conexión es");
    expect(
      buildLeadMessage({
        nombre: "Luz",
        localidad: "Otra",
        tipoLugar: "Obra nueva",
        situacion: "No sé",
        conexion: "",
      }),
    ).toBe(
      "Hola, soy Luz. Quiero pedir un medidor nuevo para una obra nueva en Otra. No sé bien qué necesito. Te mando una foto a continuación.",
    );
  });

  it("uses a safe fallback for unknown trámite variants", () => {
    expect(variantFromParam("xyz")).toBe("general");
  });
});
