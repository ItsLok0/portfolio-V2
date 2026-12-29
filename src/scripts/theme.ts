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
  initAppearancePanel(box);
}

/** Grand format : le bouton « Apparence » ouvre ou ferme les deux listes. Échap et clic extérieur ferment. */
function initAppearancePanel(box: HTMLElement): void {
  const button = box.querySelector<HTMLButtonElement>(".apparence-toggle");
  const panel = box.querySelector<HTMLElement>(".apparence-panel");
  if (!button || !panel) return;
  const set = (open: boolean) => {
    button.setAttribute("aria-expanded", String(open));
    panel.toggleAttribute("data-open", open);
  };
  button.addEventListener("click", () => set(button.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
      set(false);
      button.focus();
    }
  });
  document.addEventListener("click", (e) => {
    if (e.target instanceof Node && !box.contains(e.target)) set(false);
  });
  // Sortir du panneau au clavier le referme.
  box.addEventListener("focusout", (e) => {
    if (e.relatedTarget instanceof Node && !box.contains(e.relatedTarget)) set(false);
  });
}
