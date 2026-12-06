/**
 * Mi Perfil. Hace con fetch lo mismo que antes hacía UsuarioController con Thymeleaf:
 *  - GET /api/usuarios/me              -> nombre y @usuario del encabezado
 *  - GET /api/resenas?autor={usuario}  -> pestaña Reseñas
 *  - PATCH /api/resenas/{id}           -> editar reseña
 *  - DELETE /api/resenas/{id}          -> eliminar reseña
 * Las estadísticas y las pestañas Seguidores/Seguidos se quedan como estaban en el proyecto.
 */
document.addEventListener("DOMContentLoaded", function () {
    const username = requerirSesion();
    if (!username) return;

    const aviso = document.getElementById("avisoResena");
    const error = document.getElementById("errorResena");
    const listaResenas = document.getElementById("listaResenas");
    const resenasVacio = document.getElementById("resenasVacio");

    let resenas = [];
    let resenaSeleccionada = null;

    async function cargarEncabezado() {
        try {
            const perfil = await api("/api/usuarios/me");
            document.getElementById("perfilNombre").textContent = `${perfil.nombres || ""} ${perfil.apellidos || ""}`.trim();
            document.getElementById("perfilUsername").textContent = "@" + perfil.username;
        } catch (ex) {
            mostrarMensaje(error, ex.detalle);
        }
    }

    /** Misma tarjeta que generaba el th:each de la plantilla. */
    function tarjeta(r) {
        const imagen = urlImagen(r.lugar.imagen);
        return `
        <article class="tarjeta-resena-perfil">
            <header class="tarjeta-resena-perfil__autor">
                ${avatarSvg()}
                <strong>${escapar(r.autor.nombre)}</strong>

                <!-- Todas las reseñas de Mi Perfil son del usuario, por eso todas se pueden editar. -->
                <button type="button" class="btn-editar-resena" title="Editar reseña" aria-label="Editar reseña" data-id="${r.id}">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                        <path d="M12 20h9"></path>
                        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"></path>
                    </svg>
                </button>
            </header>

            <div class="tarjeta-resena-perfil__grid${imagen ? "" : " tarjeta-resena-perfil__grid--sin-imagen"}">
                <div class="resena-info-superior">
                    <h2 class="lugar-titulo"><a href="#">${escapar(r.lugar.nombre)}</a></h2>
                    <div class="lugar-meta">
                        <span>Categoría: <strong>${escapar(r.lugar.categoria)}</strong></span>
                        <span class="lugar-meta__ubicacion">📍 <strong>${escapar(r.lugar.direccion)}</strong></span>
                    </div>
                    <div class="estrellas" aria-label="${r.calificacion} de 5 estrellas">${estrellasHtml(r.calificacion)}</div>
                    <p class="resena-texto">“${escapar(r.texto)}”</p>
                    <span class="resena-fecha">${formatoFecha(r.fecha)}</span>
                </div>

                ${imagen ? `<div class="tarjeta-resena-perfil__media">
                    <img src="${escapar(imagen)}" alt="${escapar(r.lugar.nombre)}" class="tarjeta-resena-perfil__img">
                </div>` : ""}
            </div>
        </article>`;
    }

    async function cargarResenas() {
        try {
            resenas = await api("/api/resenas?autor=" + encodeURIComponent(username));
            listaResenas.innerHTML = resenas.map(tarjeta).join("");
            resenasVacio.hidden = resenas.length > 0;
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
        } catch (ex) {
            mostrarMensaje(aviso, "");
            mostrarMensaje(error, ex.detalle);
        } finally {
            cerrarEliminar();
        }
    });

    // ----- Pestañas y modal "Dejar de seguir" (igual que el script que tenía la plantilla) -----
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

    const modalUnfollow = document.getElementById("modalDejarSeguir");
    const btnCerrarUnfollow = document.getElementById("btnCerrarUnfollow");
    const targetHandleSpan = document.getElementById("unfollowTargetHandle");

    document.querySelectorAll(".btn-dejar-seguir").forEach(btn => {
        btn.addEventListener("click", () => {
            targetHandleSpan.textContent = btn.getAttribute("data-handle");
            modalUnfollow.classList.add("modal-unfollow-overlay--activo");
        });
    });

    function cerrarModalUnfollow() {
        modalUnfollow.classList.remove("modal-unfollow-overlay--activo");
    }

    if (btnCerrarUnfollow) btnCerrarUnfollow.addEventListener("click", cerrarModalUnfollow);
    modalUnfollow.addEventListener("click", (e) => {
        if (e.target === modalUnfollow) cerrarModalUnfollow();
    });

    cargarEncabezado();
    cargarResenas();
});
