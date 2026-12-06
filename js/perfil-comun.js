/**
 * Piezas compartidas por Mi Perfil y Perfil público:
 * pestañas, encabezado con estadísticas, tarjeta de reseña y listas de seguidores/seguidos.
 * Requiere api.js.
 */

/** Activa el cambio de pestañas (Reseñas / Seguidores / Seguidos). */
function iniciarPestanas() {
    const tabBtns = document.querySelectorAll(".tab-btn");
    const tabContenidos = document.querySelectorAll(".tab-contenido");
    tabBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            tabBtns.forEach(b => b.classList.remove("tab-btn--activo"));
            tabContenidos.forEach(c => c.classList.remove("tab-contenido--activo"));
            btn.classList.add("tab-btn--activo");
            document.getElementById(btn.getAttribute("data-target")).classList.add("tab-contenido--activo");
        });
    });
}

/** Encabezado: nombre completo, @usuario y las tres estadísticas reales. */
function pintarEncabezadoPerfil(perfil) {
    document.getElementById("perfilNombre").textContent =
        `${perfil.nombres || ""} ${perfil.apellidos || ""}`.trim() || perfil.username;
    document.getElementById("perfilUsername").textContent = "@" + perfil.username;
    document.getElementById("statResenas").textContent = perfil.totalResenas;
    document.getElementById("statSeguidores").textContent = perfil.totalSeguidores;
    document.getElementById("statSeguidos").textContent = perfil.totalSeguidos;
}

/**
 * Tarjeta de reseña con el diseño de perfil.
 * @param {object} r reseña que regresa GET /api/resenas
 * @param {boolean} editable true en Mi Perfil para mostrar el botón de editar
 */
function tarjetaResenaPerfil(r, editable) {
    const imagen = urlImagen(r.imagen || r.lugar.imagen);
    const botonEditar = editable ? `
                <button type="button" class="btn-editar-resena" title="Editar reseña" aria-label="Editar reseña" data-id="${r.id}">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                        <path d="M12 20h9"></path>
                        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"></path>
                    </svg>
                </button>` : "";
    return `
        <article class="tarjeta-resena-perfil">
            <header class="tarjeta-resena-perfil__autor">
                ${avatarSvg()}
                <strong>${escapar(r.autor.nombre || r.autor.username)}</strong>
                ${botonEditar}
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

/**
 * Un renglón de la lista de seguidores/seguidos.
 * @param {object} u usuario { username, nombre }
 * @param {string|null} usernameActual quien tiene la sesión (si es él mismo, el enlace va a Mi Perfil)
 * @param {boolean} conDejarDeSeguir muestra "Dejar de seguir" en lugar de "Ver perfil"
 */
function itemUsuario(u, usernameActual, conDejarDeSeguir) {
    const esYo = usernameActual && u.username.toLowerCase() === usernameActual.toLowerCase();
    const enlace = esYo ? "perfil.html" : "perfil-publico.html?u=" + encodeURIComponent(u.username);
    const accion = conDejarDeSeguir
        ? `<button type="button" class="btn-usuario-accion btn-dejar-seguir" data-username="${escapar(u.username)}">Dejar de seguir</button>`
        : `<a href="${enlace}" class="btn-usuario-accion btn-ver-perfil">Ver perfil</a>`;
    return `
                <li class="usuario-item">
                    <div class="usuario-info-box">
                        ${avatarSvg()}
                        <div>
                            <strong class="usuario-nombre">${escapar(u.nombre || u.username)}</strong>
                            <span class="usuario-handle">@${escapar(u.username)}</span>
                        </div>
                    </div>
                    ${accion}
                </li>`;
}

/** Pinta la lista completa, o un aviso si está vacía. */
function pintarListaUsuarios(ul, usuarios, usernameActual, conDejarDeSeguir, textoVacio) {
    ul.innerHTML = usuarios.length
        ? usuarios.map(u => itemUsuario(u, usernameActual, conDejarDeSeguir)).join("")
        : `<li class="usuario-item"><span>${escapar(textoVacio)}</span></li>`;
}