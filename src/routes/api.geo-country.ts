import { createFileRoute } from "@tanstack/react-router";

const COUNTRY_CODE_PATTERN = /^[A-Z]{2}$/;
const UNKNOWN_COUNTRIES = new Set(["XX", "T1"]);

export function getGeoCountryResponse(request: Request): Response {
  const header = request.headers.get("x-vercel-ip-country")?.trim().toUpperCase();
  const country =
    header && COUNTRY_CODE_PATTERN.test(header) && !UNKNOWN_COUNTRIES.has(header) ? header : null;

  return Response.json(
    { country },
    {
      headers: {
        "Cache-Control": "private, no-store",
      },
    },
  );
}

export const Route = createFileRoute("/api/geo-country")({
  server: {
    handlers: {
      GET: ({ request }) => getGeoCountryResponse(request),
    },
  },
});
