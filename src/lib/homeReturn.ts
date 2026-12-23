/** Whether this document arrived at the home page through a return navigation. */
export function isHomeReturnNavigation() {
  const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  if (!navigation) return false;
  if (navigation.type === "back_forward") return true;
  try { return new URL(navigation.name).pathname !== "/"; } catch { return false; }
}

export type HomePosition = { top: number; section: string | null; viewportTop?: number };
export const HOME_POSITION_KEY = "portfolio-home-position";

export function readHomePosition() {
  try {
    const value = JSON.parse(sessionStorage.getItem(HOME_POSITION_KEY) || "null");
    if (value && typeof value.top === "number" && Number.isFinite(value.top) && value.top >= 0 &&
      (typeof value.section === "string" || value.section === null)) return value as HomePosition;
  } catch { /* The page still works without storage. */ }
  return null;
}
