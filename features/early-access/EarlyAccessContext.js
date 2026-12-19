import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import EarlyAccessModal from "./components/EarlyAccessModal";
import { captureAnalyticsEvent } from "../../lib/analytics";

const EarlyAccessContext = createContext(null);

export function EarlyAccessProvider({ children }) {
  const [modalState, setModalState] = useState({
    isOpen: false,
    view: "early-access",
  });

  const openModal = useCallback((view, properties = {}) => {
    if (view === "early-access") {
      captureAnalyticsEvent("early_access_clicked", properties);
      captureAnalyticsEvent("early_access_form_opened", properties);
    }

    setModalState({
      isOpen: true,
      view,
    });
  }, []);

  const closeModal = useCallback(() => {
    setModalState((current) => ({
      ...current,
      isOpen: false,
    }));
  }, []);

  const value = useMemo(
    () => ({
      openEarlyAccess: (properties) => openModal("early-access", properties),
      openLogin: () => openModal("login"),
    }),
    [openModal],
  );

  return (
    <EarlyAccessContext.Provider value={value}>
      {children}

      <EarlyAccessModal
        isOpen={modalState.isOpen}
        view={modalState.view}
        onClose={closeModal}
        onRequestEarlyAccess={() =>
          openModal("early-access", {
            button_location: "login_modal",
          })
        }
      />
    </EarlyAccessContext.Provider>
  );
}

export function useEarlyAccess() {
  const context = useContext(EarlyAccessContext);

  if (!context) {
    throw new Error("useEarlyAccess must be used within EarlyAccessProvider.");
  }

  return context;
}
