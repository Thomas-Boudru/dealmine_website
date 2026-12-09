const ANALYTICS_EVENTS = new Set([
  "$pageview",
  "early_access_clicked",
  "early_access_form_opened",
  "early_access_submitted",
  "early_access_failed",
  "book_demo_clicked",
  "contact_clicked",
  "language_changed",
]);

const UTM_PARAMETERS = ["utm_source", "utm_medium", "utm_campaign"];

let posthogInstance = null;
let initializationPromise = null;
let trackingEnabled = false;

export function isAnalyticsAvailable() {
  return (
    process.env.NODE_ENV === "production" &&
    Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY) &&
    Boolean(process.env.NEXT_PUBLIC_POSTHOG_HOST)
  );
}

function sanitizeUrl(value) {
  if (!value || typeof value !== "string") return undefined;

  try {
    const url = new URL(value, window.location.origin);

    return `${url.origin}${url.pathname}`;
  } catch {
    return undefined;
  }
}

function sanitizeCampaignValue(value) {
  if (!value) return undefined;

  const normalized = value.trim().slice(0, 100);

  return /^[\p{L}\p{N}._~+\-/ ]+$/u.test(normalized)
    ? normalized
    : undefined;
}

function getAcquisitionProperties() {
  const searchParameters = new URLSearchParams(window.location.search);
  const properties = {};

  for (const parameter of UTM_PARAMETERS) {
    const value = sanitizeCampaignValue(searchParameters.get(parameter));

    if (value) properties[parameter] = value;
  }

  if (properties.utm_source) {
    properties.source = properties.utm_source;
  } else if (document.referrer) {
    try {
      properties.source = new URL(document.referrer).hostname || "direct";
    } catch {
      properties.source = "direct";
    }
  } else {
    properties.source = "direct";
  }

  return properties;
}

function sanitizeEvent(event) {
  if (!event?.properties) return event;

  const properties = { ...event.properties };

  for (const key of [
    "$current_url",
    "$initial_current_url",
    "$referrer",
    "$initial_referrer",
  ]) {
    const sanitized = sanitizeUrl(properties[key]);

    if (sanitized) properties[key] = sanitized;
    else delete properties[key];
  }

  return {
    ...event,
    properties,
  };
}

export async function initializeAnalytics() {
  if (!isAnalyticsAvailable() || typeof window === "undefined") return false;

  trackingEnabled = true;

  if (posthogInstance) {
    posthogInstance.set_config({
      persistence: "localStorage",
      disable_persistence: false,
    });

    return true;
  }
  if (initializationPromise) return initializationPromise;

  initializationPromise = import("posthog-js/dist/module.slim")
    .then(({ default: posthog }) => {
      if (!posthog.__loaded) {
        posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY, {
          api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
          defaults: "2026-08-30",
          persistence: "localStorage",
          persistence_name: "dealmine_analytics",
          disable_persistence: false,
          person_profiles: "never",
          autocapture: false,
          capture_pageview: false,
          capture_pageleave: false,
          capture_heatmaps: false,
          capture_dead_clicks: false,
          capture_exceptions: false,
          capture_performance: false,
          disable_session_recording: true,
          disable_surveys: true,
          advanced_disable_flags: true,
          rageclick: false,
          mask_all_text: true,
          mask_all_element_attributes: true,
          mask_personal_data_properties: true,
          before_send: sanitizeEvent,
        });
      }

      posthogInstance = posthog;

      return true;
    })
    .catch(() => {
      trackingEnabled = false;
      initializationPromise = null;

      return false;
    });

  return initializationPromise;
}

export async function clearAnalyticsPersistence() {
  trackingEnabled = false;

  if (initializationPromise && !posthogInstance) {
    await initializationPromise;
    trackingEnabled = false;
  }

  if (!posthogInstance) return;

  posthogInstance.set_config({ disable_persistence: true });
  posthogInstance.reset(true);
}

export function captureAnalyticsEvent(eventName, properties = {}) {
  if (
    !trackingEnabled ||
    !posthogInstance ||
    !ANALYTICS_EVENTS.has(eventName)
  ) {
    return;
  }

  const page = window.location.pathname;

  posthogInstance.capture(eventName, {
    ...getAcquisitionProperties(),
    page,
    ...properties,
  });
}

