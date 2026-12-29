// Chargé dans <head> avant le premier affichage : pas d'éclair blanc en mode sombre.
(function () {
  var racine = document.documentElement;
  racine.classList.add('avec-js');
  try {
    var theme = localStorage.getItem('theme');
    if (theme === 'clair' || theme === 'sombre') racine.setAttribute('data-theme', theme);
    var taille = localStorage.getItem('taille');
    if (taille === 'grand' || taille === 'tres-grand') racine.setAttribute('data-taille', taille);
  } catch (e) {
    // Stockage refusé par le navigateur : on garde le réglage du système.
  }
})();
