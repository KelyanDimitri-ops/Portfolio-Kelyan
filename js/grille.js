/* Grille de mots mêlés : mon jeu en C, adapté au navigateur */

// Chaque mot caché, avec la phrase affichée quand on le trouve
var MOTS = {
    PYTHON: "Python : le langage de mon Mini-GPT.",
    PYTORCH: "PyTorch : j'ai entraîné un modèle de 9,81 millions de paramètres avec.",
    TYPESCRIPT: "TypeScript : je construis NearCrisis avec.",
    JAVASCRIPT: "JavaScript : il fait tourner cette grille, adaptée de mon jeu en C.",
    JAVA: "Java : l'application de gestion des congés, avec JavaFX.",
    MYSQL: "MySQL : la base de données de la gestion des congés.",
    HTML: "HTML : la structure de ce site.",
    CSS: "CSS : les couleurs et la mise en page de ce site.",
    GIT: "Git : mon code est sur GitHub."
};

// Les 8 directions possibles, comme dans la version en C
var DIRECTIONS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];

var zone = document.getElementById("grille");
var info = document.getElementById("mot-info");
var boutons = document.querySelectorAll(".mots button");

var colonnes, lignes;
var lettres;      // lettres[y][x]
var cases;        // les éléments HTML, dans le même ordre
var positions;    // positions["PYTHON"] = liste des cases du mot
var debut = null; // première case de la sélection
var curseur = { x: 0, y: 0 };

function hasard(n) {
    return Math.floor(Math.random() * n);
}

function lettreAuHasard() {
    return String.fromCharCode(65 + hasard(26)); // 65 est le code de la lettre A
}

// Remplit les cases encore vides d'une ligne
function completerLigne(y) {
    lettres[y] = lettres[y].map(function (l) { return l || lettreAuHasard(); });
}

/* 1. TAILLE : moins de colonnes sur un petit écran */
function choisirTaille() {
    var largeur = window.innerWidth;
    if (largeur >= 1600) return [24, 8];
    if (largeur >= 900) return [18, 8];
    if (largeur >= 600) return [13, 10];
    return [9, 14];
}

/* 2. PLACEMENT DES MOTS */
function peutPlacerMot(mot, x, y, dx, dy) {
    for (var i = 0; i < mot.length; i++) {
        var nx = x + dx * i;
        var ny = y + dy * i;
        if (nx < 0 || nx >= colonnes || ny < 0 || ny >= lignes) return false;
        if (lettres[ny][nx] !== "" && lettres[ny][nx] !== mot[i]) return false;
    }
    return true;
}

function placerMot(mot, x, y, dx, dy) {
    positions[mot] = [];
    for (var i = 0; i < mot.length; i++) {
        lettres[y + dy * i][x + dx * i] = mot[i];
        positions[mot].push({ x: x + dx * i, y: y + dy * i });
    }
}

function placerAuHasard(mot) {
    for (var essai = 0; essai < 200; essai++) {
        var d = DIRECTIONS[hasard(8)];
        var x = hasard(colonnes);
        var y = hasard(lignes);
        if (peutPlacerMot(mot, x, y, d[0], d[1])) {
            placerMot(mot, x, y, d[0], d[1]);
            return true;
        }
    }
    return false;
}

function genererGrille() {
    var reussi = false;
    while (!reussi) {
        positions = {};
        lettres = [];
        for (var y = 0; y < lignes; y++) lettres.push(new Array(colonnes).fill(""));

        // Mon nom, toujours visible : sur une ligne si la grille est assez large
        if (colonnes >= 18) {
            var x = Math.floor((colonnes - 14) / 2);
            placerMot("KELYAN", x, 3, 1, 0);
            placerMot("CHEUFFA", x + 7, 3, 1, 0);
            completerLigne(3); // évite qu'un mot vienne se coller à mon nom
        } else {
            placerMot("KELYAN", 1, 1, 1, 0);
            placerMot("CHEUFFA", 1, 2, 1, 0);
            completerLigne(1);
            completerLigne(2);
        }

        // Les mots les plus longs d'abord : ils sont plus durs à placer
        var liste = Object.keys(MOTS).sort(function (a, b) { return b.length - a.length; });
        reussi = liste.every(placerAuHasard);
        for (var ligne = 0; ligne < lignes; ligne++) completerLigne(ligne);
    }
}

/* 3. AFFICHAGE */
function afficherGrille() {
    zone.innerHTML = "";
    zone.style.setProperty("--colonnes", colonnes);
    cases = [];
    for (var y = 0; y < lignes; y++) {
        cases.push([]);
        for (var x = 0; x < colonnes; x++) {
            var c = document.createElement("span");
            c.className = (x + y) % 2 ? "case rose" : "case";
            c.textContent = lettres[y][x].toLowerCase();
            c.dataset.x = x;
            c.dataset.y = y;
            zone.appendChild(c);
            cases[y].push(c);
        }
    }
}

// Colorie un mot et le passe en majuscules, comme dans la version en C
function montrerMot(mot) {
    positions[mot].forEach(function (p, i) {
        var c = cases[p.y][p.x];
        c.style.transitionDelay = i * 40 + "ms";
        c.classList.add("trouvee");
        c.textContent = lettres[p.y][p.x];
    });
}

function trouverMot(mot) {
    montrerMot(mot);
    info.textContent = MOTS[mot];
    boutons.forEach(function (b) {
        if (b.dataset.mot === mot) b.classList.add("trouve");
    });
}

/* 4. SÉLECTION */
// Liste des cases entre deux points, ou rien si ce n'est pas une ligne droite
function chemin(a, b) {
    var ex = b.x - a.x;
    var ey = b.y - a.y;
    if (ex !== 0 && ey !== 0 && Math.abs(ex) !== Math.abs(ey)) return [];
    var resultat = [];
    for (var i = 0; i <= Math.max(Math.abs(ex), Math.abs(ey)); i++) {
        resultat.push({ x: a.x + Math.sign(ex) * i, y: a.y + Math.sign(ey) * i });
    }
    return resultat;
}

function dessinerSelection(fin) {
    zone.querySelectorAll(".selection").forEach(function (c) { c.classList.remove("selection"); });
    if (debut === null || !fin) return;
    chemin(debut, fin).forEach(function (p) { cases[p.y][p.x].classList.add("selection"); });
}

function verifierMot(fin) {
    var mot = chemin(debut, fin).map(function (p) { return lettres[p.y][p.x]; }).join("");
    var inverse = mot.split("").reverse().join("");
    debut = null;
    dessinerSelection();
    if (MOTS[mot]) trouverMot(mot);
    else if (MOTS[inverse]) trouverMot(inverse);
}

function choisirCase(p) {
    if (debut === null) {
        debut = p;
        dessinerSelection(p);
    } else {
        verifierMot(p);
    }
}

function lireCase(evenement) {
    var c = evenement.target.closest(".case");
    return c ? { x: Number(c.dataset.x), y: Number(c.dataset.y) } : null;
}

/* 5. SOURIS, DOIGT ET CLAVIER */
zone.addEventListener("pointerdown", function (e) {
    var p = lireCase(e);
    if (p) choisirCase(p);
});
zone.addEventListener("pointerover", function (e) {
    if (debut !== null && lireCase(e)) dessinerSelection(lireCase(e));
});
zone.addEventListener("pointerup", function (e) {
    var p = lireCase(e);
    if (debut !== null && p && (p.x !== debut.x || p.y !== debut.y)) verifierMot(p);
});
zone.addEventListener("pointercancel", function () {
    debut = null;
    dessinerSelection();
});

function montrerCurseur(visible) {
    zone.querySelectorAll(".curseur").forEach(function (c) { c.classList.remove("curseur"); });
    if (visible) cases[curseur.y][curseur.x].classList.add("curseur");
}

zone.addEventListener("keydown", function (e) {
    var fleches = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };
    if (fleches[e.key]) {
        curseur.x = (curseur.x + fleches[e.key][0] + colonnes) % colonnes;
        curseur.y = (curseur.y + fleches[e.key][1] + lignes) % lignes;
        dessinerSelection(curseur);
    } else if (e.key === " ") {
        choisirCase({ x: curseur.x, y: curseur.y });
    } else {
        return;
    }
    e.preventDefault();
    montrerCurseur(true);
});
zone.addEventListener("blur", function () { montrerCurseur(false); });

// Cliquer sur un mot de la liste le montre dans la grille
boutons.forEach(function (b) {
    b.addEventListener("click", function () { trouverMot(b.dataset.mot); });
});

/* 6. DÉMARRAGE */
function demarrer() {
    var taille = choisirTaille();
    if (taille[0] === colonnes) return; // même taille : on garde la partie
    colonnes = taille[0];
    lignes = taille[1];
    curseur = { x: 0, y: 0 };
    debut = null;
    genererGrille();
    afficherGrille();
    montrerMot("KELYAN");
    montrerMot("CHEUFFA");
    boutons.forEach(function (b) {
        if (b.classList.contains("trouve")) montrerMot(b.dataset.mot);
    });
}

demarrer();
window.addEventListener("resize", demarrer);
