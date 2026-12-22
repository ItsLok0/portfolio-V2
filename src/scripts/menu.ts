const MOBILE = "(max-width: 47.99em)";

/** Menu burger : bouton, panneau, Échap pour fermer. Sans ce script, le menu reste affiché. */
export function initMenu(): void {
  const button = document.querySelector<HTMLButtonElement>(".menu-toggle");
  const panel = document.getElementById("panneau-menu");
  if (!button || !panel) return;
  const mq = window.matchMedia(MOBILE);

  const set = (open: boolean) => {
    button.setAttribute("aria-expanded", String(open));
    panel.toggleAttribute("data-open", open);
  };
  // Replié par défaut en CSS (html.js) : aucun saut au chargement.

  button.addEventListener("click", () => set(button.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
      set(false);
      button.focus();
    }
  });
  // Fermer en passant au grand format évite un état incohérent.
  mq.addEventListener("change", () => set(false));
}
