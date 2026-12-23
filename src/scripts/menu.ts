const MOBILE = "(max-width: 47.99em)";

/** Menu burger : bouton, panneau, Échap pour fermer. Sans ce script, le menu reste affiché. */
export function initMenu(): void {
  const button = document.querySelector<HTMLButtonElement>(".menu-toggle");
  const panel = document.getElementById("panneau-menu");
  if (!button || !panel) return;
  const header = button.closest("header");
  const mq = window.matchMedia(MOBILE);

  const set = (open: boolean) => {
    // La barre passe en position fixe à l'ouverture : on garde la place de l'en-tête.
    if (header) header.style.minHeight = open ? `${header.offsetHeight}px` : "";
    button.setAttribute("aria-expanded", String(open));
    panel.toggleAttribute("data-open", open);
    document.documentElement.toggleAttribute("data-menu-open", open);
    // Le reste de la page est inerte : ni clavier ni lecteur d'écran derrière le menu.
    for (const el of document.body.children) {
      if (el !== header && el.tagName !== "SCRIPT") (el as HTMLElement).inert = open;
    }
  };
  
  // Replié par défaut en CSS (html.js) : aucun saut au chargement.

  button.addEventListener("click", () => set(button.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
      set(false);
      button.focus();
    }
  });
  // iOS Safari peut ignorer overflow: hidden : on bloque aussi le geste tactile hors du panneau,
  // et dans le panneau tant qu'il n'a rien à faire défiler (sinon la page derrière bouge).
  document.addEventListener(
    "touchmove",
    (e) => {
      if (button.getAttribute("aria-expanded") !== "true") return;
      const defilable = panel.scrollHeight > panel.clientHeight;
      if (!(defilable && e.target instanceof Node && panel.contains(e.target))) e.preventDefault();
    },
    { passive: false },
  );
  // Fermer en passant au grand format évite un état incohérent.
  mq.addEventListener("change", () => set(false));
}
