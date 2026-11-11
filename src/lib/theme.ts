export type ThemePreference = "light" | "dark" | "auto";

export const THEME_STORAGE_KEY = "vanity-theme";
export const THEME_EVENT = "vanity-theme-change";

// Runs in the page head before anything is painted, so the site opens in the
// right theme instead of flashing light and then switching. "auto" (also the
// default when nothing is saved) follows the device setting.
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});var d=t==="dark"||(t!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;if(d){r.classList.add("dark")}r.style.colorScheme=d?"dark":"light"}catch(e){}})();`;

export function readThemePreference(): ThemePreference {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === "light" || saved === "dark" ? saved : "auto";
  } catch {
    // Storage can be blocked (private browsing, strict settings): fall back to auto.
    return "auto";
  }
}

// Puts the html element in the right state for a preference.
export function applyTheme(preference: ThemePreference) {
  const dark =
    preference === "dark" ||
    (preference === "auto" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  root.style.colorScheme = dark ? "dark" : "light";
}
