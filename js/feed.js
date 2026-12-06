/**
 * Inicio (feed).
 *  - GET /api/usuarios/me -> tarjeta de resumen y saludo (antes lo ponía Thymeleaf con ${perfil}).
 *  - Las reseñas del feed y el modal "Crear reseña" siguen como estaban en el proyecto (datos de ejemplo);
 *    conectarlos a la API es trabajo pendiente del integrante 1.
 */
document.addEventListener("DOMContentLoaded", function () {
    if (!requerirSesion()) return;

    api("/api/usuarios/me").then(function (perfil) {
        document.getElementById("resumenNombre").textContent = perfil.nombres || "";
        document.getElementById("resumenHandle").textContent = "@" + perfil.username;
        document.getElementById("resumenSeguidores").textContent = perfil.totalSeguidores;
        document.getElementById("resumenSeguidos").textContent = perfil.totalSeguidos;
        document.getElementById("saludoMovil").textContent = "Buenos días, " + (perfil.nombres || "");
    }).catch(function (ex) {
        console.error(ex);
    });

    // ----- Control del modal (igual que el script que tenía la plantilla) -----
    const btnAbrir = document.getElementById("btnAbrirModal");
    const btnCerrar = document.getElementById("btnCerrarModal");
    const btnCancelar = document.getElementById("btnCancelarModal");
    const modal = document.getElementById("modalCrearResena");

    function abrirModal() { modal.classList.add("modal-overlay--activo"); }
    function cerrarModal() { modal.classList.remove("modal-overlay--activo"); }

    if (btnAbrir) btnAbrir.addEventListener("click", abrirModal);
    if (btnCerrar) btnCerrar.addEventListener("click", cerrarModal);
    if (btnCancelar) btnCancelar.addEventListener("click", cerrarModal);

    modal.addEventListener("click", function (e) {
        if (e.target === modal) cerrarModal();
    });

    const estrellas = document.querySelectorAll(".estrella-interactiva");
    const inputCalificacion = document.getElementById("inputCalificacion");

    estrellas.forEach((estrella, idx) => {
        estrella.addEventListener("click", () => {
            const val = idx + 1;
            inputCalificacion.value = val;
            estrellas.forEach((e, i) => {
                if (i < val) {
                    e.textContent = "★";
                    e.classList.add("estrella--activa");
                } else {
                    e.textContent = "☆";
                    e.classList.remove("estrella--activa");
                }
            });
        });
    });
});
