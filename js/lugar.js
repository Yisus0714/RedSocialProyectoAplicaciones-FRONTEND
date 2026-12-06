/**
 * Página de detalle de un lugar: lugar.html?id=<id>
 * Consume GET /api/lugares/{id}, GET /api/resenas?lugarId={id},
 * POST /api/resenas y POST /api/resenas/{id}/reportes.
 */
document.addEventListener("DOMContentLoaded", function () {
    const idLugar = Number(parametroUrl("id"));
    const username = usuarioActual(); // null si no hay sesión: la página es pública

    const error = document.getElementById("errorLugar");
    const cargando = document.getElementById("cargandoLugar");
    const ficha = document.getElementById("fichaLugar");
    const seccionResenas = document.getElementById("seccionResenas");
    const lista = document.getElementById("listaResenasLugar");

    let lugar = null;

    if (!Number.isInteger(idLugar) || idLugar <= 0) {
        cargando.hidden = true;
        mostrarMensaje(error, "No se indicó un lugar válido. Vuelve al catálogo y elige uno.");
        return;
    }

    // ----- Ficha del lugar -----
    function dato(etiqueta, valor) {
        if (!valor) return "";
        return `<div class="lugar-dato"><span class="lugar-dato__etiqueta">${etiqueta}</span><span>${escapar(valor)}</span></div>`;
    }

    function pintarFicha() {
        const imagen = urlImagen(lugar.imagen, 800);
        document.title = "The Spot - " + lugar.nombre;
        ficha.innerHTML = `
          ${imagen ? `<div class="lugar-ficha__media"><img src="${escapar(imagen)}" alt="${escapar(lugar.nombre)}" class="lugar-ficha__img"></div>` : ""}
          <div class="lugar-ficha__info">
            <h1 class="lugar-ficha__nombre">${escapar(lugar.nombre)}</h1>
            <div class="lugar-ficha__datos">
              ${dato("Dirección:", lugar.direccion)}
              ${dato("Categoría:", lugar.categoria ? lugar.categoria.nombre : "")}
              ${dato("Rango de precios:", lugar.rangoPrecios)}
              ${dato("Horario:", lugar.horario)}
              ${dato("Teléfono:", lugar.telefono)}
              <div class="lugar-dato">
                <span class="lugar-dato__etiqueta">Calificación:</span>
                <span class="lugar-calificacion"><span class="estrella-icono" aria-hidden="true">★</span>
                  <strong>${Number(lugar.promedio || 0).toFixed(1)}</strong>
                  <span class="resenas-conteo">(${lugar.totalResenas} ${lugar.totalResenas === 1 ? "reseña" : "reseñas"})</span>
                </span>
              </div>
            </div>
            ${lugar.descripcion ? `<p class="lugar-ficha__descripcion">${escapar(lugar.descripcion)}</p>` : ""}
            <button type="button" class="btn btn--primario lugar-ficha__btn" id="btnAbrirResena">⊕ Reseña</button>
          </div>`;
        ficha.hidden = false;
        document.getElementById("btnAbrirResena").addEventListener("click", abrirModalResena);
    }

    // ----- Reseñas -----
    function tarjetaResena(r) {
        const imagen = urlImagen(r.imagen || (lugar && lugar.imagen), 700);
        const enlaceAutor = "perfil-publico.html?u=" + encodeURIComponent(r.autor.username);
        const esPropia = username && r.autor.username.toLowerCase() === username.toLowerCase();
        return `
        <article class="tarjeta-resena-feed tarjeta-resena-lugar">
          <header class="tarjeta-resena-feed__autor">
            ${avatarSvg()}
            <div class="autor-info">
              <strong class="autor-info__nombre"><a href="${enlaceAutor}">${escapar(r.autor.nombre || r.autor.username)}</a></strong>
              <span class="autor-info__estado">@${escapar(r.autor.username)}</span>
            </div>
            ${esPropia ? "" : `<button type="button" class="btn-reportar" data-id="${r.id}"
                aria-label="Reportar reseña" title="Reportar reseña">!</button>`}
          </header>

          <div class="tarjeta-resena-feed__grid${imagen ? "" : " tarjeta-resena-feed__grid--sin-imagen"}">
            <div class="resena-info-superior">
                <h2 class="lugar-titulo"><a href="lugar.html?id=${encodeURIComponent(r.lugar.id)}">${escapar(r.lugar.nombre)}</a></h2>
                <div class="lugar-meta">
                    <span>Categoría: <strong>${escapar(r.lugar.categoria)}</strong></span>
                </div>
                <p class="resena-texto">“${escapar(r.texto)}”</p>
            </div>

            ${imagen ? `<div class="tarjeta-resena-feed__media">
              <img src="${escapar(imagen)}" alt="${escapar(r.lugar.nombre)}" class="tarjeta-resena-feed__img">
            </div>` : ""}

            <div class="resena-info-inferior">
              <div class="resena-calificacion">
                <div class="estrellas" aria-label="${r.calificacion} de 5 estrellas">${estrellasHtml(r.calificacion)}</div>
                <span class="calificacion-numero">${Number(r.calificacion).toFixed(1)}</span>
              </div>
              <div class="tarjeta-resena-feed__fecha">${formatoFecha(r.fecha)}</div>
            </div>
          </div>
        </article>`;
    }

    async function cargarResenas() {
        try {
            const resenas = await api("/api/resenas?lugarId=" + idLugar);
            lista.innerHTML = resenas.length
                ? resenas.map(tarjetaResena).join("")
                : '<p class="resenas-vacio">Todavía no hay reseñas de este lugar. ¡Sé la primera persona en opinar!</p>';
        } catch (ex) {
            lista.innerHTML = "";
            mostrarMensaje(error, ex.detalle);
        }
        seccionResenas.hidden = false;
    }

    async function cargarTodo() {
        mostrarMensaje(error, "");
        try {
            lugar = await api("/api/lugares/" + idLugar);
        } catch (ex) {
            cargando.hidden = true;
            mostrarMensaje(error, ex.status === 404 ? "Este lugar no existe o ya fue eliminado." : ex.detalle);
            return;
        }
        cargando.hidden = true;
        pintarFicha();
        await cargarResenas();
    }

    /** Las acciones que necesitan cuenta mandan a iniciar sesión. */
    function requiereSesion() {
        if (usuarioActual()) return true;
        location.href = "login.html";
        return false;
    }

    // ----- Modal: compartir reseña -----
    const modalResena = document.getElementById("modalResena");
    const formResena = document.getElementById("formResena");
    const errorResena = document.getElementById("errorResena");
    const inputTexto = document.getElementById("inputTexto");
    const inputCalificacion = document.getElementById("inputCalificacion");
    const estrellas = document.querySelectorAll("#estrellasSelector .estrella-interactiva");

    function pintarEstrellas(valor) {
        inputCalificacion.value = valor;
        estrellas.forEach((e, i) => {
            const llena = i < valor;
            e.textContent = llena ? "★" : "☆";
            e.classList.toggle("estrella--activa", llena);
        });
    }
    estrellas.forEach((estrella, idx) => estrella.addEventListener("click", () => pintarEstrellas(idx + 1)));

    function abrirModalResena() {
        if (!requiereSesion()) return;
        formResena.reset();
        pintarEstrellas(0);
        mostrarMensaje(errorResena, "");
        document.getElementById("subtituloModalResena").textContent = "Cuéntanos qué tal estuvo " + lugar.nombre + ".";
        modalResena.classList.add("modal-overlay--activo");
    }
    function cerrarModalResena() { modalResena.classList.remove("modal-overlay--activo"); }

    document.getElementById("btnCerrarResena").addEventListener("click", cerrarModalResena);
    document.getElementById("btnCancelarResena").addEventListener("click", cerrarModalResena);
    modalResena.addEventListener("click", e => { if (e.target === modalResena) cerrarModalResena(); });

    formResena.addEventListener("submit", async function (e) {
        e.preventDefault();
        mostrarMensaje(errorResena, "");
        const calificacion = Number(inputCalificacion.value);
        const texto = inputTexto.value.trim();
        if (calificacion < 1) return mostrarMensaje(errorResena, "Selecciona de 1 a 5 estrellas.");
        if (!texto) return mostrarMensaje(errorResena, "Escribe tu comentario.");

        const boton = formResena.querySelector("button[type=submit]");
        boton.disabled = true;
        try {
            await api("/api/resenas", { method: "POST", body: { lugarId: idLugar, calificacion, texto } });
            cerrarModalResena();
            await cargarTodo(); // refresca promedio, total y lista
        } catch (ex) {
            mostrarMensaje(errorResena, ex.detalle);
        } finally {
            boton.disabled = false;
        }
    });

    // ----- Modal: reportar reseña -----
    const modalReporte = document.getElementById("modalReporte");
    const formReporte = document.getElementById("formReporte");
    const errorReporte = document.getElementById("errorReporte");
    const toast = document.getElementById("toastReporte");
    let resenaAReportar = null;
    let temporizadorToast = null;

    function abrirModalReporte(idResena) {
        if (!requiereSesion()) return;
        resenaAReportar = idResena;
        formReporte.reset();
        mostrarMensaje(errorReporte, "");
        modalReporte.classList.add("modal-overlay--activo");
    }
    function cerrarModalReporte() { modalReporte.classList.remove("modal-overlay--activo"); }

    lista.addEventListener("click", function (e) {
        const boton = e.target.closest(".btn-reportar");
        if (boton) abrirModalReporte(Number(boton.dataset.id));
    });
    document.getElementById("btnCerrarReporte").addEventListener("click", cerrarModalReporte);
    document.getElementById("btnCancelarReporte").addEventListener("click", cerrarModalReporte);
    modalReporte.addEventListener("click", e => { if (e.target === modalReporte) cerrarModalReporte(); });

    function mostrarToast() {
        toast.hidden = false;
        clearTimeout(temporizadorToast);
        temporizadorToast = setTimeout(() => { toast.hidden = true; }, 6000);
    }

    formReporte.addEventListener("submit", async function (e) {
        e.preventDefault();
        mostrarMensaje(errorReporte, "");
        const boton = formReporte.querySelector("button[type=submit]");
        boton.disabled = true;
        try {
            await api("/api/resenas/" + resenaAReportar + "/reportes", {
                method: "POST",
                body: {
                    motivo: document.getElementById("selectMotivo").value,
                    comentario: document.getElementById("inputDetalles").value.trim(),
                },
            });
            cerrarModalReporte();
            mostrarToast();
        } catch (ex) {
            mostrarMensaje(errorReporte, ex.detalle);
        } finally {
            boton.disabled = false;
        }
    });

    cargarTodo();
});