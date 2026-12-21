export const THEME_KEY = "pp-theme";
export const MODE_KEY = "pp-mode";
const THEMES = ["ivoire", "ambre", "cobalt", "sauge"];
const MODES = ["systeme", "clair", "sombre"];

/** Lit un choix enregistré ; ignore toute valeur inconnue. */
function read(key: string, allowed: string[], fallback: string): string {
  try {
    const v = localStorage.getItem(key);
    return v && allowed.includes(v) ? v : fallback;
  } catch {
    return fallback;
  }
}

export function applyTheme(theme: string, mode: string, root: HTMLElement = document.documentElement): void {
  root.dataset.theme = THEMES.includes(theme) ? theme : "ivoire";
  if (mode === "clair" || mode === "sombre") root.dataset.mode = mode;
  else delete root.dataset.mode;
}

export function initThemeSwitcher(): void {
  const box = document.querySelector<HTMLElement>("[data-theme-switcher]");
  const themeSelect = document.getElementById("choix-theme") as HTMLSelectElement | null;
  const modeSelect = document.getElementById("choix-mode") as HTMLSelectElement | null;
  if (!box || !themeSelect || !modeSelect) return;

  themeSelect.value = read(THEME_KEY, THEMES, "ivoire");
  modeSelect.value = read(MODE_KEY, MODES, "systeme");
  box.hidden = false;

  const save = () => {
    applyTheme(themeSelect.value, modeSelect.value);
    try {
      localStorage.setItem(THEME_KEY, themeSelect.value);
      localStorage.setItem(MODE_KEY, modeSelect.value);
    } catch {
      /* stockage indisponible : le choix vaut pour la page seulement */
    }
  };
  themeSelect.addEventListener("change", save);
  modeSelect.addEventListener("change", save);
}
