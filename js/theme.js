/* Mode clair / sombre */

// localStorage garde le choix du visiteur, même après avoir fermé la page
function lireChoix() {
    try { return localStorage.getItem("theme"); } catch (e) { return null; }
}

function garderChoix(theme) {
    try { localStorage.setItem("theme", theme); } catch (e) { /* stockage bloqué : tant pis */ }
}

// Le CSS regarde l'attribut data-bs-theme de la balise <html>
function appliquerTheme(theme) {
    document.documentElement.setAttribute("data-bs-theme", theme);
}

// 1. Au chargement : le choix du visiteur, sinon le réglage de son appareil
var appareilSombre = window.matchMedia("(prefers-color-scheme: dark)").matches;
var choix = lireChoix();
if (choix !== "light" && choix !== "dark") choix = appareilSombre ? "dark" : "light";
appliquerTheme(choix);

// 2. Au clic sur le bouton : on passe à l'autre mode
document.addEventListener("DOMContentLoaded", function () {
    var bouton = document.getElementById("btn-theme");

    function mettreAJourBouton() {
        var sombre = choix === "dark";
        bouton.innerHTML = sombre ? '<i class="bi bi-sun-fill"></i>' : '<i class="bi bi-moon-fill"></i>';
        bouton.setAttribute("aria-label", sombre ? "Passer en mode clair" : "Passer en mode sombre");
    }

    bouton.addEventListener("click", function () {
        choix = choix === "dark" ? "light" : "dark";
        appliquerTheme(choix);
        garderChoix(choix);
        mettreAJourBouton();
    });

    mettreAJourBouton();
});
