/**
 * Catálogo:
 *  - GET /api/categorias                              -> opciones del filtro
 *  - GET /api/lugares?query=&categoria=&orden=        -> tarjetas
 * Los filtros se guardan en la URL para poder recargar o compartir la búsqueda.
 * Es pública (no pide sesión), igual que antes.
 */
document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("formCatalogo");
    const grid = document.getElementById("gridCatalogo");
    const error = document.getElementById("errorCatalogo");
    const sinLugares = document.getElementById("sinLugares");
    const selectCategoria = document.getElementById("selectCategoria");

    function filtrosDeUrl() {
        const p = new URLSearchParams(location.search);
        return {
            query: p.get("query") || "",
            categoria: p.get("categoria") || "",
            orden: p.get("orden") || "recientes",
        };
    }

    function tarjeta(lugar) {
        const imagen = urlImagen(lugar.imagen);
        return `
        <article class="tarjeta-catalogo">
          ${imagen ? `<div class="tarjeta-catalogo__media">
            <img src="${escapar(imagen)}" alt="${escapar(lugar.nombre)}" class="tarjeta-catalogo__img">
          </div>` : ""}
          <div class="tarjeta-catalogo__body">
            <span class="tarjeta-catalogo__categoria">${escapar(lugar.categoria ? lugar.categoria.nombre : "")}</span>
            <h3 class="tarjeta-catalogo__titulo">${escapar(lugar.nombre)}</h3>
            <div class="tarjeta-catalogo__ubicacion">${escapar(lugar.direccion)}</div>
            <div class="tarjeta-catalogo__footer">
              <div class="calificacion-box">
                <span class="estrella-icono" aria-hidden="true">★</span>
                <strong>${Number(lugar.promedio || 0).toFixed(1)}</strong>
              </div>
              <span class="resenas-conteo">${lugar.totalResenas} reseñas</span>
            </div>
          </div>
        </article>`;
    }

    async function cargarCategorias(seleccionada) {
        try {
            const categorias = await api("/api/categorias");
            selectCategoria.innerHTML = '<option value="">Todas las categorías</option>' +
                categorias.map(c => `<option value="${escapar(c.nombre)}">${escapar(c.nombre)}</option>`).join("");
            selectCategoria.value = seleccionada;
        } catch (ex) {
            mostrarMensaje(error, ex.detalle);
        }
    }

    async function cargarLugares(filtros) {
        mostrarMensaje(error, "");
        sinLugares.hidden = true;
        grid.innerHTML = "";
        try {
            const params = new URLSearchParams(filtros);
            const lugares = await api("/api/lugares?" + params.toString());
            sinLugares.hidden = lugares.length > 0;
            grid.innerHTML = lugares.map(tarjeta).join("");
        } catch (ex) {
            mostrarMensaje(error, ex.status === 400 ? "Revisa los filtros del catálogo." : ex.detalle);
        }
    }

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        const filtros = {
            query: form.query.value.trim(),
            categoria: form.categoria.value,
            orden: form.orden.value,
        };
        history.replaceState(null, "", "catalogo.html?" + new URLSearchParams(filtros).toString());
        cargarLugares(filtros);
    });

    const inicial = filtrosDeUrl();
    form.query.value = inicial.query;
    form.orden.value = inicial.orden;
    cargarCategorias(inicial.categoria);
    cargarLugares(inicial);
});
