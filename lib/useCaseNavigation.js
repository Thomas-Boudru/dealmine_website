export const USE_CASE_NAVIGATION_EVENT = "dealmine:use-case-navigation";

export function requestUseCaseNavigation(useCaseId) {
  if (typeof window === "undefined") return;

  window.dispatchEvent(
    new CustomEvent(USE_CASE_NAVIGATION_EVENT, {
      detail: { useCaseId },
    }),
  );
}
