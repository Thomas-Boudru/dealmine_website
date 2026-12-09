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
  disableAnalytics,
  initializeAnalytics,
  isAnalyticsAvailable,
} from "../../lib/analytics";
import styles from "../../styles/common/AnalyticsConsent.module.css";

const CONSENT_STORAGE_KEY = "dealmine_analytics_consent";
const AnalyticsConsentContext = createContext(null);

function readStoredConsent() {
  try {
    return window.localStorage.getItem(CONSENT_STORAGE_KEY);
  } catch {
    return null;
  }
}

function storeConsent(value) {
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, value);
  } catch {
    // Keep the choice for the current page when browser storage is unavailable.
  }
}

export function AnalyticsConsentProvider({ children }) {
  const router = useRouter();
  const { t } = useTranslation();
  const [consent, setConsent] = useState("loading");
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false);
  const [isAnalyticsReady, setIsAnalyticsReady] = useState(false);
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

    const storedConsent = readStoredConsent();

    if (storedConsent === "granted") {
      setConsent("granted");
      enableTracking();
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
    storeConsent("granted");
    setConsent("granted");
    setIsPreferencesOpen(false);
    enableTracking();
  }, [enableTracking]);

  const rejectAnalytics = useCallback(() => {
    storeConsent("denied");
    disableAnalytics();
    setConsent("denied");
    setIsAnalyticsReady(false);
    setIsPreferencesOpen(false);
  }, []);

  const value = useMemo(
    () => ({
      analyticsAvailable,
      consent,
      openAnalyticsPreferences: () => setIsPreferencesOpen(true),
    }),
    [analyticsAvailable, consent],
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
            <strong>{t("Privacy-friendly analytics")}</strong>

            <p>
              {t(
                "With your permission, DealMine sends privacy-friendly traffic and conversion events to PostHog. No analytics cookies, session recordings, form content or personal profiles are used.",
              )}{" "}
              <Link href="/privacy-policy">{t("Learn more")}</Link>
            </p>
          </div>

          <div className={styles.actions}>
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

