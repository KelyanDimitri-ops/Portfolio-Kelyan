/* Menu sur téléphone : ouvrir, puis refermer après un clic sur un lien */
var menu = document.getElementById("menu-nav");

document.getElementById("btn-menu").addEventListener("click", function () {
    menu.classList.toggle("show");
});

document.querySelectorAll("#menu-nav .nav-link").forEach(function (lien) {
    lien.addEventListener("click", function () {
        menu.classList.remove("show");
    });
});
