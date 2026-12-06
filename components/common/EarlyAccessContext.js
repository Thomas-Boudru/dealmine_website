import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import EarlyAccessModal from "../landing/EarlyAccessModal";

const EarlyAccessContext = createContext(null);

export function EarlyAccessProvider({ children }) {
  const [modalState, setModalState] = useState({
    isOpen: false,
    view: "early-access",
    metadata: null,
  });

  const openModal = useCallback((view, metadata = {}) => {
    setModalState({
      isOpen: true,
      view,
      metadata: {
        currentPage:
          typeof window === "undefined"
            ? undefined
            : `${window.location.pathname}${window.location.search}${window.location.hash}`,
        ...metadata,
      },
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
      openEarlyAccess: (metadata) => openModal("early-access", metadata),
      openLogin: (metadata) => openModal("login", metadata),
    }),
    [openModal],
  );

  return (
    <EarlyAccessContext.Provider value={value}>
      {children}

      <EarlyAccessModal
        isOpen={modalState.isOpen}
        view={modalState.view}
        metadata={modalState.metadata}
        onClose={closeModal}
        onRequestEarlyAccess={() =>
          setModalState((current) => ({
            ...current,
            view: "early-access",
          }))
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
