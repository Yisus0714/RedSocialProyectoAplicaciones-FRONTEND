/**
 * Perfil público: perfil-publico.html?u={username}
 *  - GET /api/usuarios/{username}                -> encabezado y estadísticas
 *  - GET /api/resenas?autor={username}           -> pestaña Reseñas
 *  - GET /api/usuarios/{username}/seguidores     -> pestaña Seguidores (y saber si ya lo sigues)
 *  - GET /api/usuarios/{username}/seguidos       -> pestaña Seguidos
 *  - PUT /api/usuarios/me/seguidos/{username}    -> seguir
 *  - DELETE /api/usuarios/me/seguidos/{username} -> dejar de seguir
 * Se puede ver sin sesión; para seguir hay que iniciar sesión.
 * Requiere api.js y perfil-comun.js.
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
    iniciarPestanas();

    const u = encodeURIComponent(username);
    const btnSeguimiento = document.getElementById("btnSeguimientoEstado");
    const modalUnfollow = document.getElementById("modalDejarSeguirPublico");
    const listaResenas = document.getElementById("listaResenas");
    const resenasVacio = document.getElementById("resenasVacio");
    const listaSeguidores = document.getElementById("listaSeguidores");
    const listaSeguidos = document.getElementById("listaSeguidos");

    /** Cambia el botón entre "Seguir" y "Dejar de seguir". */
    function pintarBoton(siguiendo) {
        btnSeguimiento.setAttribute("data-estado", siguiendo ? "siguiendo" : "no_siguiendo");
        btnSeguimiento.textContent = siguiendo ? "Dejar de seguir" : "Seguir";
        btnSeguimiento.className = "btn-accion-seguimiento " + (siguiendo ? "btn-dejar-seguir" : "btn-seguir");
        btnSeguimiento.hidden = false;
    }

    async function cargarEncabezado() {
        const perfil = await api("/api/usuarios/" + u);
        pintarEncabezadoPerfil(perfil);
        const nombre = perfil.nombres || perfil.username;
        document.title = "The Spot - Perfil de " + nombre;
        document.getElementById("tituloSeguidores").textContent = "Seguidores de " + nombre;
        document.getElementById("tituloSeguidos").textContent = "Seguidos por " + nombre;
    }

    async function cargarResenas() {
        const resenas = await api("/api/resenas?autor=" + u);
        listaResenas.innerHTML = resenas.map(r => tarjetaResenaPerfil(r, false)).join("");
        resenasVacio.hidden = resenas.length > 0;
    }

    async function cargarSeguimiento() {
        const [seguidores, seguidos] = await Promise.all([
            api(`/api/usuarios/${u}/seguidores`),
            api(`/api/usuarios/${u}/seguidos`),
        ]);
        pintarListaUsuarios(listaSeguidores, seguidores, actual, false, "Todavía no tiene seguidores.");
        pintarListaUsuarios(listaSeguidos, seguidos, actual, false, "Todavía no sigue a nadie.");
        // Lo sigues si apareces en su lista de seguidores.
        pintarBoton(!!actual && seguidores.some(s => s.username.toLowerCase() === actual.toLowerCase()));
    }

    async function cargarTodo() {
        try {
            await cargarEncabezado();
            await Promise.all([cargarResenas(), cargarSeguimiento()]);
        } catch (ex) {
            // El usuario no existe o está inactivo: igual que antes, se regresa a Inicio.
            if (ex.status === 404) location.href = "index.html";
            else console.error(ex);
        }
    }

    // ----- Seguir / dejar de seguir -----
    btnSeguimiento.addEventListener("click", async () => {
        if (!actual) {
            location.href = "login.html";
            return;
        }
        if (btnSeguimiento.getAttribute("data-estado") === "siguiendo") {
            document.getElementById("unfollowTargetHandlePublico").textContent = "@" + username;
            modalUnfollow.classList.add("modal-unfollow-overlay--activo");
            return;
        }
        try {
            await api("/api/usuarios/me/seguidos/" + u, { method: "PUT" });
            await cargarEncabezado();
            await cargarSeguimiento();
        } catch (ex) {
            alertaSuave(ex.detalle);
        }
    });

    function cerrarModal() { modalUnfollow.classList.remove("modal-unfollow-overlay--activo"); }
    document.getElementById("btnCerrarUnfollowPublico").addEventListener("click", cerrarModal);
    modalUnfollow.addEventListener("click", e => { if (e.target === modalUnfollow) cerrarModal(); });

    document.getElementById("btnConfirmarUnfollowPublico").addEventListener("click", async () => {
        try {
            await api("/api/usuarios/me/seguidos/" + u, { method: "DELETE" });
            await cargarEncabezado();
            await cargarSeguimiento();
        } catch (ex) {
            alertaSuave(ex.detalle);
        } finally {
            cerrarModal();
        }
    });

    /** Muestra el error debajo del botón (sin usar alert). */
    function alertaSuave(texto) {
        let p = document.getElementById("errorSeguimiento");
        if (!p) {
            p = document.createElement("p");
            p.id = "errorSeguimiento";
            p.className = "texto-error";
            btnSeguimiento.insertAdjacentElement("afterend", p);
        }
        p.textContent = texto;
    }

    cargarTodo();
});