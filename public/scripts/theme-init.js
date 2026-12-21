// Applique le thème enregistré avant l'affichage (évite un flash de mauvais thème).
(function () {
  try {
    var t = localStorage.getItem("pp-theme");
    var m = localStorage.getItem("pp-mode");
    var root = document.documentElement;
    if (["ivoire", "ambre", "cobalt", "sauge"].indexOf(t) !== -1) root.dataset.theme = t;
    if (m === "clair" || m === "sombre") root.dataset.mode = m;
  } catch (e) {}
})();
