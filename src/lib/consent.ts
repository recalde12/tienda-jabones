// src/lib/consent.ts
// Elección de cookies del visitante, compartida por el aviso y la analítica.

export const CONSENT_KEY = "cookie-consent"; // 'granted' | 'denied'
export const CONSENT_GRANTED_EVENT = "cookie-consent:granted";

export function hasAnalyticsConsent(): boolean {
  try {
    return localStorage.getItem(CONSENT_KEY) === "granted";
  } catch {
    return false;
  }
}
