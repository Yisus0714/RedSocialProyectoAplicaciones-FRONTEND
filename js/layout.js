/**
 * Comportamiento del encabezado común: menú hamburguesa y botón de cerrar sesión.
 */
document.addEventListener("DOMContentLoaded", function () {
    const btnMenu = document.getElementById("btnMenuMovilGlobal");
    const menuDesplegable = document.getElementById("menuMovilDesplegableGlobal");
    if (btnMenu && menuDesplegable) {
        btnMenu.addEventListener("click", function () {
            menuDesplegable.classList.toggle("menu-movil-desplegable--activo");
        });
    }

    document.querySelectorAll("[data-cerrar-sesion]").forEach(function (enlace) {
        enlace.addEventListener("click", function (e) {
            e.preventDefault();
            cerrarSesion();
        });
    });
});
