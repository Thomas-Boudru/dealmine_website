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
  });

  const openModal = useCallback((view) => {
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
      openEarlyAccess: () => openModal("early-access"),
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
