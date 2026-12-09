import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useTranslation } from "react-i18next";
import {
  captureAnalyticsEvent,
  clearAnalyticsPersistence,
  initializeAnalytics,
  isAnalyticsAvailable,
} from "../../lib/analytics";
import styles from "../../styles/common/AnalyticsConsent.module.css";

const CONSENT_STORAGE_KEY = "dealmine_analytics_consent";
const EXCLUSION_STORAGE_KEY = "dealmine_analytics_excluded";
const AnalyticsConsentContext = createContext(null);

function readStoredValue(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function storeValue(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Keep the choice for the current page when browser storage is unavailable.
  }
}

function removeStoredValue(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Keep the current in-memory state when browser storage is unavailable.
  }
}

export function AnalyticsConsentProvider({ children }) {
  const router = useRouter();
  const { t } = useTranslation();
  const [consent, setConsent] = useState("loading");
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false);
  const [isAnalyticsReady, setIsAnalyticsReady] = useState(false);
  const [isAnalyticsExcluded, setIsAnalyticsExcluded] = useState(false);
  const lastPageViewRef = useRef(null);
  const analyticsAvailable = isAnalyticsAvailable();

  const enableTracking = useCallback(async () => {
    const initialized = await initializeAnalytics();

    setIsAnalyticsReady(initialized);
  }, []);

  useEffect(() => {
    if (!analyticsAvailable) {
      setConsent("unavailable");
      return;
    }

    const storedConsent = readStoredValue(CONSENT_STORAGE_KEY);
    const storedExclusion =
      readStoredValue(EXCLUSION_STORAGE_KEY) === "true";

    setIsAnalyticsExcluded(storedExclusion);

    if (storedConsent === "granted") {
      setConsent("granted");

      if (!storedExclusion) enableTracking();
    } else if (storedConsent === "denied") {
      setConsent("denied");
    } else {
      setConsent("pending");
      setIsPreferencesOpen(true);
    }
  }, [analyticsAvailable, enableTracking]);

  useEffect(() => {
    if (!isAnalyticsReady || !router.isReady) {
      lastPageViewRef.current = null;
      return;
    }

    const page = router.asPath.split(/[?#]/)[0] || "/";
    const language = router.locale || "en";
    const pageViewKey = `${language}:${page}`;

    if (lastPageViewRef.current === pageViewKey) return;

    lastPageViewRef.current = pageViewKey;
    captureAnalyticsEvent("$pageview", {
      language,
      page: window.location.pathname,
    });
  }, [isAnalyticsReady, router.asPath, router.isReady, router.locale]);

  const acceptAnalytics = useCallback(() => {
    storeValue(CONSENT_STORAGE_KEY, "granted");
    removeStoredValue(EXCLUSION_STORAGE_KEY);
    setConsent("granted");
    setIsAnalyticsExcluded(false);
    setIsPreferencesOpen(false);
    enableTracking();
  }, [enableTracking]);

  const rejectAnalytics = useCallback(async () => {
    storeValue(CONSENT_STORAGE_KEY, "denied");
    removeStoredValue(EXCLUSION_STORAGE_KEY);
    setConsent("denied");
    setIsAnalyticsExcluded(false);
    setIsAnalyticsReady(false);
    setIsPreferencesOpen(false);
    await clearAnalyticsPersistence();
  }, []);

  const excludeAnalytics = useCallback(async () => {
    storeValue(EXCLUSION_STORAGE_KEY, "true");
    setIsAnalyticsExcluded(true);
    setIsAnalyticsReady(false);
    setIsPreferencesOpen(false);
    await clearAnalyticsPersistence();
  }, []);

  const includeAnalytics = useCallback(() => {
    removeStoredValue(EXCLUSION_STORAGE_KEY);
    setIsAnalyticsExcluded(false);
    setIsPreferencesOpen(false);

    if (consent === "granted") enableTracking();
  }, [consent, enableTracking]);

  const value = useMemo(
    () => ({
      analyticsAvailable,
      consent,
      isAnalyticsExcluded,
      openAnalyticsPreferences: () => setIsPreferencesOpen(true),
    }),
    [analyticsAvailable, consent, isAnalyticsExcluded],
  );

  const showPreferences =
    analyticsAvailable &&
    isPreferencesOpen &&
    consent !== "loading" &&
    consent !== "unavailable";

  return (
    <AnalyticsConsentContext.Provider value={value}>
      {children}

      {showPreferences && (
        <aside
          className={styles.banner}
          aria-label={t("Analytics preferences")}
          aria-live={consent === "pending" ? "polite" : "off"}
        >
          <div className={styles.content}>
            <strong>
              {t(
                isAnalyticsExcluded
                  ? "Analytics are disabled for this browser"
                  : "Privacy-friendly analytics",
              )}
            </strong>

            <p>
              {t(
                isAnalyticsExcluded
                  ? "This browser is excluded from production analytics. You can include it again at any time."
                  : "With your permission, DealMine stores an anonymous analytics identifier in this browser and sends privacy-friendly traffic and conversion events to PostHog. No analytics cookies, session recordings, form content or personal profiles are used.",
              )}{" "}
              <Link href="/privacy-policy">{t("Learn more")}</Link>
            </p>
          </div>

          <div className={styles.actions}>
            {isAnalyticsExcluded ? (
              <>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={() => setIsPreferencesOpen(false)}
                >
                  {t("Close")}
                </button>

                <button
                  type="button"
                  className={styles.primaryButton}
                  onClick={includeAnalytics}
                >
                  {t("Include this browser")}
                </button>
              </>
            ) : (
              <>
                {consent === "granted" && (
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={excludeAnalytics}
                  >
                    {t("Exclude my visits")}
                  </button>
                )}

                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={rejectAnalytics}
                >
                  {t("Reject analytics")}
                </button>

                <button
                  type="button"
                  className={styles.primaryButton}
                  onClick={acceptAnalytics}
                >
                  {t("Allow analytics")}
                </button>
              </>
            )}
          </div>
        </aside>
      )}
    </AnalyticsConsentContext.Provider>
  );
}

export function useAnalyticsConsent() {
  const context = useContext(AnalyticsConsentContext);

  if (!context) {
    throw new Error(
      "useAnalyticsConsent must be used within AnalyticsConsentProvider.",
    );
  }

  return context;
}

