/**
 * Mi Perfil:
 *  - GET /api/usuarios/me                        -> encabezado y estadísticas
 *  - GET /api/resenas?autor={usuario}            -> pestaña Reseñas
 *  - GET /api/usuarios/{usuario}/seguidores      -> pestaña Seguidores
 *  - GET /api/usuarios/{usuario}/seguidos        -> pestaña Seguidos
 *  - PATCH /api/resenas/{id}                     -> editar reseña
 *  - DELETE /api/resenas/{id}                    -> eliminar reseña
 *  - DELETE /api/usuarios/me/seguidos/{username} -> dejar de seguir
 * Requiere api.js y perfil-comun.js.
 */
document.addEventListener("DOMContentLoaded", function () {
    const username = requerirSesion();
    if (!username) return;
    iniciarPestanas();

    const aviso = document.getElementById("avisoResena");
    const error = document.getElementById("errorResena");
    const listaResenas = document.getElementById("listaResenas");
    const resenasVacio = document.getElementById("resenasVacio");
    const listaSeguidores = document.getElementById("listaSeguidores");
    const listaSeguidos = document.getElementById("listaSeguidos");

    let resenas = [];
    let resenaSeleccionada = null;
    let usuarioPorDejar = null;

    async function cargarEncabezado() {
        try {
            pintarEncabezadoPerfil(await api("/api/usuarios/me"));
        } catch (ex) {
            mostrarMensaje(error, ex.detalle);
        }
    }

    async function cargarResenas() {
        try {
            resenas = await api("/api/resenas?autor=" + encodeURIComponent(username));
            listaResenas.innerHTML = resenas.map(r => tarjetaResenaPerfil(r, true)).join("");
            resenasVacio.hidden = resenas.length > 0;
        } catch (ex) {
            mostrarMensaje(error, ex.detalle);
        }
    }

    async function cargarSeguimiento() {
        const u = encodeURIComponent(username);
        try {
            const [seguidores, seguidos] = await Promise.all([
                api(`/api/usuarios/${u}/seguidores`),
                api(`/api/usuarios/${u}/seguidos`),
            ]);
            pintarListaUsuarios(listaSeguidores, seguidores, username, false, "Aún no tienes seguidores.");
            pintarListaUsuarios(listaSeguidos, seguidos, username, true, "Aún no sigues a nadie.");
        } catch (ex) {
            mostrarMensaje(error, ex.detalle);
        }
    }

    // ----- Editar / eliminar reseña -----
    const modalEditar = document.getElementById("modalEditarResena");
    const modalEliminar = document.getElementById("modalEliminarResena");
    const formEditar = document.getElementById("formEditarResena");
    const errorEditar = document.getElementById("errorEditar");
    const inputLugar = document.getElementById("editarLugar");
    const inputTexto = document.getElementById("editarTexto");
    const inputCalificacion = document.getElementById("editarCalificacion");
    const estrellas = document.querySelectorAll("#estrellasEditar .estrella-interactiva");

    function pintarEstrellas(valor) {
        inputCalificacion.value = valor;
        estrellas.forEach((e, i) => {
            const llena = i < valor;
            e.textContent = llena ? "★" : "☆";
            e.classList.toggle("estrella--activa", llena);
        });
    }
    estrellas.forEach((estrella, idx) => estrella.addEventListener("click", () => pintarEstrellas(idx + 1)));

    // Abre Editar con los datos de la reseña elegida (los botones se crean dinámicamente).
    listaResenas.addEventListener("click", e => {
        const btn = e.target.closest(".btn-editar-resena");
        if (!btn) return;
        resenaSeleccionada = resenas.find(r => String(r.id) === btn.dataset.id);
        if (!resenaSeleccionada) return;
        inputLugar.value = resenaSeleccionada.lugar.nombre;
        inputTexto.value = resenaSeleccionada.texto;
        pintarEstrellas(resenaSeleccionada.calificacion);
        mostrarMensaje(errorEditar, "");
        modalEditar.classList.add("modal-overlay--activo");
    });

    function cerrarEditar() { modalEditar.classList.remove("modal-overlay--activo"); }
    function cerrarEliminar() { modalEliminar.classList.remove("modal-overlay--activo"); }

    document.getElementById("btnCerrarEditar").addEventListener("click", cerrarEditar);
    document.getElementById("btnCancelarEditar").addEventListener("click", cerrarEditar);
    modalEditar.addEventListener("click", e => { if (e.target === modalEditar) cerrarEditar(); });

    formEditar.addEventListener("submit", async e => {
        e.preventDefault();
        try {
            await api("/api/resenas/" + resenaSeleccionada.id, {
                method: "PATCH",
                body: { calificacion: Number(inputCalificacion.value), texto: inputTexto.value },
            });
            cerrarEditar();
            mostrarMensaje(error, "");
            mostrarMensaje(aviso, "Reseña actualizada correctamente.");
            cargarResenas();
        } catch (ex) {
            mostrarMensaje(errorEditar, ex.detalle);
        }
    });

    // Eliminar, dentro de Editar, pide confirmación antes de borrar.
    document.getElementById("btnAbrirEliminar").addEventListener("click", () => {
        cerrarEditar();
        modalEliminar.classList.add("modal-overlay--activo");
    });
    document.getElementById("btnCancelarEliminar").addEventListener("click", cerrarEliminar);
    modalEliminar.addEventListener("click", e => { if (e.target === modalEliminar) cerrarEliminar(); });

    document.getElementById("btnConfirmarEliminar").addEventListener("click", async () => {
        try {
            await api("/api/resenas/" + resenaSeleccionada.id, { method: "DELETE" });
            mostrarMensaje(error, "");
            mostrarMensaje(aviso, "Reseña eliminada correctamente.");
            cargarResenas();
            cargarEncabezado();
        } catch (ex) {
            mostrarMensaje(aviso, "");
            mostrarMensaje(error, ex.detalle);
        } finally {
            cerrarEliminar();
        }
    });

    // ----- Dejar de seguir (pestaña Seguidos) -----
    const modalUnfollow = document.getElementById("modalDejarSeguir");
    function cerrarModalUnfollow() { modalUnfollow.classList.remove("modal-unfollow-overlay--activo"); }

    listaSeguidos.addEventListener("click", e => {
        const btn = e.target.closest(".btn-dejar-seguir");
        if (!btn) return;
        usuarioPorDejar = btn.dataset.username;
        document.getElementById("unfollowTargetHandle").textContent = "@" + usuarioPorDejar;
        modalUnfollow.classList.add("modal-unfollow-overlay--activo");
    });
    document.getElementById("btnCerrarUnfollow").addEventListener("click", cerrarModalUnfollow);
    modalUnfollow.addEventListener("click", e => { if (e.target === modalUnfollow) cerrarModalUnfollow(); });

    document.getElementById("btnConfirmarUnfollow").addEventListener("click", async () => {
        try {
            await api("/api/usuarios/me/seguidos/" + encodeURIComponent(usuarioPorDejar), { method: "DELETE" });
            cargarSeguimiento();
            cargarEncabezado();
        } catch (ex) {
            mostrarMensaje(error, ex.detalle);
        } finally {
            cerrarModalUnfollow();
        }
    });

    cargarEncabezado();
    cargarResenas();
    cargarSeguimiento();
});