import { describe, expect, it } from "vitest";
import { getGeoCountryResponse } from "@/routes/api.geo-country";

describe("Vercel geo country endpoint", () => {
  it("returns a normalized country from the Vercel request header without caching it", async () => {
    const request = new Request("https://example.test/api/geo-country", {
      headers: { "x-vercel-ip-country": " ar " },
    });

    const response = getGeoCountryResponse(request);

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    await expect(response.json()).resolves.toEqual({ country: "AR" });
  });

  it.each([undefined, "", "XX", "T1", "USA"])(
    "returns an unknown country for invalid or missing header %s",
    async (country) => {
      const request = new Request("https://example.test/api/geo-country", {
        headers: country === undefined ? undefined : { "x-vercel-ip-country": country },
      });

      const response = getGeoCountryResponse(request);

      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toEqual({ country: null });
    },
  );
});
