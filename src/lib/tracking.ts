// Google Ads (gtag.js), Google Tag Manager + click/lead attribution.
//
// Replace GOOGLE_ADS_ID and the conversion labels with the real values from
// Google Ads (Goals → Conversions → each action → "Tag setup").
//
// Consent route: no cookie banner. The tag only loads for visitors outside the
// regions that require prior consent (EEA, UK, Switzerland) and is also skipped
// when the region can't be resolved or the browser sends Global Privacy Control.

import type { Attribution, Variant } from "./site";

export const GOOGLE_ADS_ID = "AW-XXXXXXXXXX";
export const GOOGLE_TAG_MANAGER_ID = "GTM-M2JL8X7K";

export const CONVERSION_LABELS = {
  form_submit: "LABEL_FORM_SUBMIT",
  whatsapp_click: "LABEL_WHATSAPP_CLICK",
  phone_click: "LABEL_PHONE_CLICK",
} as const;

export type ConversionName = keyof typeof CONVERSION_LABELS;

export type LeadEventName =
  "lead_whatsapp_click" | "lead_phone_click" | "lead_form_submit" | "lead_form_cta_click";

export type LeadEventPlacement =
  | "header"
  | "flotante"
  | "barra_inferior"
  | "cta_final"
  | "gracias"
  | "footer"
  | "formulario"
  | "cta_hero";

const IS_PLACEHOLDER = GOOGLE_ADS_ID.includes("XXXX");
const LEAD_EVENT_DEDUPE_MS = 1000;

const CONSENT_REGIONS = new Set([
  "AT",
  "BE",
  "BG",
  "HR",
  "CY",
  "CZ",
  "DK",
  "EE",
  "FI",
  "FR",
  "DE",
  "GR",
  "HU",
  "IE",
  "IT",
  "LV",
  "LT",
  "LU",
  "MT",
  "NL",
  "PL",
  "PT",
  "RO",
  "SK",
  "SI",
  "ES",
  "SE",
  "IS",
  "LI",
  "NO",
  "GB",
  "CH",
]);

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
  interface Navigator {
    globalPrivacyControl?: boolean;
  }
}

type State = "pending" | "allowed" | "blocked";
let state: State = "pending";
let started = false;
const queue: Array<[ConversionName, Record<string, string>]> = [];
type LeadEvent = { event: LeadEventName; placement: LeadEventPlacement };
const pendingLeadEvents: LeadEvent[] = [];
const lastLeadEventAt = new Map<string, number>();

/* ---------------- Attribution (gclid + UTM) ---------------- */

const ATTR_KEYS = ["gclid", "utm_source", "utm_medium", "utm_campaign", "utm_term"] as const;
const ATTR_STORAGE = "lead_attribution";
const PENDING_SUBMISSION = "pending_form_submission";
type PendingSubmission = { tramite: Variant; localidad: string };
let pendingSubmission: PendingSubmission | null = null;
let pendingWhatsAppUrl: string | null = null;

export function captureAttribution(): Attribution {
  if (typeof window === "undefined") return {};
  let stored: Attribution = {};
  try {
    stored = JSON.parse(sessionStorage.getItem(ATTR_STORAGE) || "{}");
  } catch {
    stored = {};
  }
  const params = new URLSearchParams(window.location.search);
  const fresh: Attribution = {};
  for (const k of ATTR_KEYS) {
    const v = params.get(k);
    if (v) fresh[k] = v.slice(0, 200);
  }
  const merged = Object.keys(fresh).length ? fresh : stored;
  try {
    sessionStorage.setItem(ATTR_STORAGE, JSON.stringify(merged));
  } catch {
    /* storage unavailable */
  }
  return merged;
}

export function markPendingFormSubmission(submission: PendingSubmission, whatsappUrl: string) {
  pendingSubmission = submission;
  pendingWhatsAppUrl = whatsappUrl;
  try {
    sessionStorage.setItem(PENDING_SUBMISSION, JSON.stringify(submission));
  } catch {
    /* storage unavailable */
  }
}

export function takePendingFormWhatsAppUrl() {
  const url = pendingWhatsAppUrl;
  pendingWhatsAppUrl = null;
  return url;
}

export function trackPendingFormSubmission() {
  if (typeof window === "undefined") return;
  let submission = pendingSubmission;
  pendingSubmission = null;
  try {
    const stored = sessionStorage.getItem(PENDING_SUBMISSION);
    sessionStorage.removeItem(PENDING_SUBMISSION);
    if (!submission && stored) submission = JSON.parse(stored) as PendingSubmission;
  } catch {
    /* storage unavailable */
  }
  if (submission) {
    if (trackLeadEvent("lead_form_submit", "formulario")) {
      trackConversion("form_submit", {
        tramite: submission.tramite,
        localidad: submission.localidad,
      });
    }
  }
}

/* ---------------- Region gate + tag loading ---------------- */

export function trackLeadEvent(event: LeadEventName, placement: LeadEventPlacement): boolean {
  if (typeof window === "undefined" || state === "blocked") return false;

  if (event !== "lead_form_submit") {
    const key = `${event}:${placement}`;
    const now = Date.now();
    const previous = lastLeadEventAt.get(key);
    if (previous !== undefined && now - previous < LEAD_EVENT_DEDUPE_MS) return false;
    lastLeadEventAt.set(key, now);
  }

  const payload: LeadEvent = { event, placement };
  if (state === "pending") {
    pendingLeadEvents.push(payload);
  } else {
    window.dataLayer!.push(payload);
  }
  return true;
}

function loadGoogleTagManager() {
  const src = `https://www.googletagmanager.com/gtm.js?id=${GOOGLE_TAG_MANAGER_ID}`;
  if (Array.from(document.scripts).some((script) => script.src === src)) return;

  window.dataLayer!.push({ "gtm.start": Date.now(), event: "gtm.js" });
  const script = document.createElement("script");
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

async function resolveCountry(): Promise<string | null> {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 2000);
    const res = await fetch("/cdn-cgi/trace", { signal: ctrl.signal, cache: "no-store" });
    clearTimeout(timer);
    if (!res.ok) return null;
    const text = await res.text();
    const kv: Record<string, string> = {};
    for (const line of text.split("\n")) {
      const i = line.indexOf("=");
      if (i > 0) kv[line.slice(0, i)] = line.slice(i + 1).trim();
    }
    const host = kv["h"];
    if (host && host !== window.location.host && host !== window.location.hostname) return null;
    const loc = kv["loc"];
    if (!loc || loc === "XX" || loc === "T1") return null;
    return loc.toUpperCase();
  } catch {
    return null;
  }
}

function allow() {
  state = "allowed";
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  loadGoogleTagManager();
  for (const event of pendingLeadEvents.splice(0)) {
    window.dataLayer!.push(event);
  }
  window.gtag("js", new Date());
  window.gtag("config", GOOGLE_ADS_ID);

  // Skip the network request while the ID is still a placeholder;
  // events keep queueing in dataLayer so the wiring can be checked.
  if (!IS_PLACEHOLDER) {
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`;
    document.head.appendChild(s);
  }

  for (const [name, params] of queue.splice(0)) send(name, params);
}

export function initTracking() {
  if (typeof window === "undefined" || started) return;
  started = true;
  if (navigator.globalPrivacyControl) {
    state = "blocked";
    return;
  }
  void resolveCountry().then((country) => {
    if (!country || CONSENT_REGIONS.has(country)) {
      state = "blocked";
      queue.length = 0;
      return;
    }
    allow();
  });
}

function send(name: ConversionName, params: Record<string, string>) {
  if (!window.gtag) return;
  window.gtag("event", name, params);
  window.gtag("event", "conversion", {
    send_to: `${GOOGLE_ADS_ID}/${CONVERSION_LABELS[name]}`,
    ...params,
  });
}

/**
 * Sends a conversion. `localidad` and `tramite` (landing variant from ?tramite=)
 * always go out, along with non-empty placement details and captured attribution.
 */
export function trackConversion(name: ConversionName, params: Record<string, string | undefined>) {
  if (typeof window === "undefined" || state === "blocked") return;
  const extra: Record<string, string> = {};
  for (const [k, v] of Object.entries(params)) if (v) extra[k] = v;
  const payload: Record<string, string> = {
    ...extra,
    ...captureAttribution(),
    tramite: params["tramite"] || "general",
    localidad: params["localidad"] || "sin_especificar",
  };
  if (state === "pending") {
    queue.push([name, payload]);
    return;
  }
  send(name, payload);
}
