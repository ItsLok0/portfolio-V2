// Applique le thème enregistré avant l'affichage (évite un flash de mauvais thème).
(function () {
  // Indique que JavaScript est actif avant le premier affichage : le sélecteur de thème
  // réserve alors sa place tout de suite (pas de décalage de mise en page).
  document.documentElement.classList.add("js");
  try {
    var t = localStorage.getItem("pp-theme");
    var m = localStorage.getItem("pp-mode");
    var root = document.documentElement;
    if (["ivoire", "ambre", "cobalt", "sauge"].indexOf(t) !== -1) root.dataset.theme = t;
    if (m === "clair" || m === "sombre") root.dataset.mode = m;
  } catch (e) {}
})();
