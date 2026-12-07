
document.addEventListener("DOMContentLoaded", function () {
    const username = requerirSesion();
    if (!username) return;

    const lista = document.getElementById("listaResenasFeed");
    const avisoFeed = document.getElementById("avisoFeed");
    const errorFeed = document.getElementById("errorFeed");

    let lugares = [];

    // ----- Tarjeta de resumen -----
    async function cargarResumen() {
        try {
            const perfil = await api("/api/usuarios/me");
            const nombre = perfil.nombres || perfil.username;
            document.getElementById("resumenNombre").textContent = nombre;
            document.getElementById("resumenHandle").textContent = "@" + perfil.username;
            document.getElementById("resumenAvatar").innerHTML = avatarPerfil(perfil.fotoPerfil, "avatar avatar--lg");
            mostrarMensaje(document.getElementById("resumenBio"), perfil.biografia);
            document.getElementById("resumenSeguidores").textContent = perfil.totalSeguidores;
            document.getElementById("resumenSeguidos").textContent = perfil.totalSeguidos;
            document.getElementById("saludoMovil").textContent = "Buenos días, " + nombre;
        } catch (ex) {
            mostrarMensaje(errorFeed, ex.detalle);
        }
    }

    // ----- Feed -----
    function tarjetaResena(r) {
        const imagen = urlImagen(r.imagen || r.lugar.imagen, 700);
        const enlaceAutor = "perfil-publico.html?u=" + encodeURIComponent(r.autor.username);
        return `
        <article class="tarjeta-resena-feed">
          <header class="tarjeta-resena-feed__autor">
            ${avatarPerfil(r.autor.fotoPerfil)}
            <div class="autor-info">
              <strong class="autor-info__nombre"><a href="${enlaceAutor}">${escapar(r.autor.nombre || r.autor.username)}</a></strong>
              <span class="autor-info__estado">Seguido</span>
            </div>
            <button type="button" class="btn-reportar" data-id="${r.id}"
                aria-label="Reportar reseña" title="Reportar reseña">!</button>
          </header>

          <div class="tarjeta-resena-feed__grid${imagen ? "" : " tarjeta-resena-feed__grid--sin-imagen"}">
            <div class="resena-info-superior">
              <h2 class="lugar-titulo"><a href="lugar.html?id=${encodeURIComponent(r.lugar.id)}">${escapar(r.lugar.nombre)}</a></h2>
              <div class="lugar-meta">
                <span>Categoría: <strong>${escapar(r.lugar.categoria)}</strong></span>
                <span class="lugar-meta__ubicacion">📍 <strong>${escapar(r.lugar.direccion)}</strong></span>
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

    async function cargarFeed() {
        mostrarMensaje(errorFeed, "");
        try {
            const resenas = await api("/api/resenas?seguidoPor=" + encodeURIComponent(username));
            lista.innerHTML = resenas.length
                ? resenas.map(tarjetaResena).join("")
                : '<p class="resenas-vacio">Todavía no hay reseñas de las personas que sigues.</p>';
        } catch (ex) {
            lista.innerHTML = "";
            mostrarMensaje(errorFeed, ex.detalle);
        }
    }

    // ----- Modal Crear reseña -----
    const modal = document.getElementById("modalCrearResena");
    const form = document.getElementById("formCrearResena");
    const errorModal = document.getElementById("errorCrearResena");
    const inputLugar = document.getElementById("inputLugar");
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

    async function cargarLugares() {
        if (lugares.length > 0) return;
        try {
            lugares = await api("/api/lugares");
            document.getElementById("listaLugares").innerHTML =
                lugares.map(l => `<option value="${escapar(l.nombre)}"></option>`).join("");
        } catch (ex) {
            mostrarMensaje(errorModal, ex.detalle);
        }
    }

    function abrirModal() {
        form.reset();
        pintarEstrellas(0);
        mostrarMensaje(errorModal, "");
        modal.classList.add("modal-overlay--activo");
        cargarLugares();
    }
    function cerrarModal() { modal.classList.remove("modal-overlay--activo"); }

    document.getElementById("btnAbrirModal").addEventListener("click", abrirModal);
    document.getElementById("btnCerrarModal").addEventListener("click", cerrarModal);
    document.getElementById("btnCancelarModal").addEventListener("click", cerrarModal);
    modal.addEventListener("click", e => { if (e.target === modal) cerrarModal(); });

    form.addEventListener("submit", async function (e) {
        e.preventDefault();
        mostrarMensaje(errorModal, "");

        // El usuario escribe el nombre; la API necesita el id del lugar.
        const nombre = inputLugar.value.trim().toLowerCase();
        const lugar = lugares.find(l => l.nombre.toLowerCase() === nombre);
        const calificacion = Number(inputCalificacion.value);
        const texto = inputTexto.value.trim();

        if (!lugar) return mostrarMensaje(errorModal, "Elige un lugar de la lista.");
        if (calificacion < 1) return mostrarMensaje(errorModal, "Selecciona de 1 a 5 estrellas.");
        if (!texto) return mostrarMensaje(errorModal, "Escribe tu comentario.");

        const boton = form.querySelector("button[type=submit]");
        boton.disabled = true;
        try {
            await api("/api/resenas", { method: "POST", body: { lugarId: lugar.id, calificacion, texto } });
            cerrarModal();
            mostrarMensaje(avisoFeed, "Reseña publicada. La puedes ver en Mi Perfil.");
        } catch (ex) {
            mostrarMensaje(errorModal, ex.detalle);
        } finally {
            boton.disabled = false;
        }
    });

    cargarResumen();
    cargarFeed();
});