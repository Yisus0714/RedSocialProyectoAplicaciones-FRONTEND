/**
 * Perfil público: perfil-publico.html?u={username}
 *  - GET /api/usuarios/{username} -> nombre y @usuario del encabezado (antes lo ponía Thymeleaf).
 *  - Si es el propio usuario va a Mi Perfil; si no existe, a Inicio (igual que hacía UsuarioController).
 * Lo demás (estadísticas, reseñas, listas y botón de seguir) se queda como estaba en el proyecto.
 */
document.addEventListener("DOMContentLoaded", function () {
    const username = parametroUrl("u");
    const actual = usuarioActual();

    if (!username) {
        location.href = "index.html";
        return;
    }
    if (actual && actual.toLowerCase() === username.toLowerCase()) {
        location.href = "perfil.html";
        return;
    }

    api("/api/usuarios/" + encodeURIComponent(username)).then(function (perfil) {
        document.getElementById("perfilNombre").textContent = `${perfil.nombres || ""} ${perfil.apellidos || ""}`.trim();
        document.getElementById("perfilUsername").textContent = "@" + perfil.username;
        document.title = "The Spot - Perfil de " + (perfil.nombres || perfil.username);
    }).catch(function () {
        location.href = "index.html";
    });

    // ----- Script que tenía la plantilla (pestañas y botón de seguimiento) -----
    const tabBtns = document.querySelectorAll(".tab-btn");
    const tabContenidos = document.querySelectorAll(".tab-contenido");

    tabBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            const targetId = btn.getAttribute("data-target");
            tabBtns.forEach(b => b.classList.remove("tab-btn--activo"));
            tabContenidos.forEach(c => c.classList.remove("tab-contenido--activo"));

            btn.classList.add("tab-btn--activo");
            document.getElementById(targetId).classList.add("tab-contenido--activo");
        });
    });

    const btnSeguimiento = document.getElementById("btnSeguimientoEstado");
    const modalUnfollow = document.getElementById("modalDejarSeguirPublico");
    const btnCerrarUnfollow = document.getElementById("btnCerrarUnfollowPublico");
    const btnConfirmarUnfollow = document.getElementById("btnConfirmarUnfollowPublico");
    const statSeguidores = document.getElementById("statSeguidores");

    btnSeguimiento.addEventListener("click", () => {
        const estadoActual = btnSeguimiento.getAttribute("data-estado");

        if (estadoActual === "siguiendo") {
            modalUnfollow.classList.add("modal-unfollow-overlay--activo");
        } else {
            btnSeguimiento.setAttribute("data-estado", "siguiendo");
            btnSeguimiento.textContent = "Dejar de seguir";
            btnSeguimiento.className = "btn-accion-seguimiento btn-dejar-seguir";

            let val = parseInt(statSeguidores.textContent);
            statSeguidores.textContent = val + 1;
        }
    });

    function cerrarModal() {
        modalUnfollow.classList.remove("modal-unfollow-overlay--activo");
    }

    btnCerrarUnfollow.addEventListener("click", cerrarModal);
    modalUnfollow.addEventListener("click", (e) => {
        if (e.target === modalUnfollow) cerrarModal();
    });

    btnConfirmarUnfollow.addEventListener("click", () => {
        btnSeguimiento.setAttribute("data-estado", "no_siguiendo");
        btnSeguimiento.textContent = "Seguir";
        btnSeguimiento.className = "btn-accion-seguimiento btn-seguir";

        let val = parseInt(statSeguidores.textContent);
        if (val > 0) statSeguidores.textContent = val - 1;

        cerrarModal();
    });
});
