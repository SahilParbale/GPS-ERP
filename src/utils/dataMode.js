/**
 * GPS Spindle Industrial ERP — Data Mode & Seed Configuration Controller
 *
 * Defaults to live realistic demo seed data across all ERP screens and modules,
 * allowing clients to immediately inspect and test the full application.
 */

const CLEAN_SLATE_STORAGE_KEY = 'gps_erp_clean_slate_mode';

/**
 * Returns true only if the user explicitly opted into Clean Slate (Empty Data) mode.
 * Defaults to false so seed data is shown across all modules.
 */
export function isCleanSlateMode() {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return false;
  try {
    return localStorage.getItem(CLEAN_SLATE_STORAGE_KEY) === 'true';
  } catch (_e) {
    return false;
  }
}

/**
 * Enable or disable Clean Slate mode
 */
export function setCleanSlateMode(enable) {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(CLEAN_SLATE_STORAGE_KEY, enable ? 'true' : 'false');
    window.dispatchEvent(new CustomEvent('gps_datamode_change', { detail: { cleanSlate: !!enable } }));
  } catch (_e) {}
}

/**
 * Toggle clean slate mode and optionally reload page
 */
export function toggleCleanSlateMode(reload = false) {
  const current = isCleanSlateMode();
  const next = !current;
  setCleanSlateMode(next);
  if (reload && typeof window !== 'undefined') {
    window.location.reload();
  }
  return next;
}

/**
 * Clean up legacy or unwanted cached data if explicitly requested
 */
export function purgeSeedStorage() {
  // Kept for explicit reset functionality if needed
  console.info('[GPS ERP] purgeSeedStorage called.');
}

export const clearCachedMockData = purgeSeedStorage;
