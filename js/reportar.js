/**
 * Reportar reseña. Cualquier <button class="btn-reportar" data-id="12"> abre el modal.
 * Consume POST /api/resenas/{id}/reportes.
 */
document.addEventListener("DOMContentLoaded", function () {
    document.body.insertAdjacentHTML("beforeend", `
      <div class="modal-overlay" id="modalReporte">
        <div class="modal-card">
          <header class="modal-card__header">
            <div class="modal-card__titulos">
              <h2 class="modal-card__titulo">REPORTAR RESEÑA</h2>
              <p class="modal-card__subtitulo">Ayúdanos a mantener la comunidad segura. Tu reporte es anónimo</p>
            </div>
            <button type="button" class="modal-card__btn-cerrar" id="btnCerrarReporte" aria-label="Cerrar">&times;</button>
          </header>
          <form class="modal-card__form" id="formReporte" novalidate>
            <p id="errorReporte" class="texto-error" role="alert" hidden></p>
            <div class="grupo-form">
              <label class="etiqueta-modal" for="selectMotivo">Motivo del reporte</label>
              <select id="selectMotivo" class="campo campo--borde">
                <option>Spam</option>
                <option>Contenido ofensivo</option>
                <option>Información falsa</option>
              </select>
            </div>
            <div class="grupo-form">
              <label class="etiqueta-modal" for="inputDetalles">Detalles adicionales</label>
              <textarea id="inputDetalles" maxlength="500" class="campo campo--borde textarea-modal" placeholder="Cuéntanos más sobre el problema..."></textarea>
            </div>
            <footer class="modal-card__acciones">
              <button type="button" class="btn-modal-cancelar" id="btnCancelarReporte">Cancelar</button>
              <button type="submit" class="btn btn--primario btn-modal-publicar">Reportar</button>
            </footer>
          </form>
        </div>
      </div>
      <aside class="toast-reporte" id="toastReporte" role="status" aria-live="polite" hidden>
        <span class="toast-reporte__icono" aria-hidden="true">&#128276;</span>
        <strong>¡Gracias por tu reporte!</strong>
        <p>Los administradores revisarán esta reseña.</p>
      </aside>`);

    const modal = document.getElementById("modalReporte");
    const form = document.getElementById("formReporte");
    const error = document.getElementById("errorReporte");
    const toast = document.getElementById("toastReporte");
    let resenaId = null, botonOrigen = null, temporizador = null;

    function abrir(boton) {
        if (!usuarioActual()) { location.href = "login.html"; return; }
        botonOrigen = boton;
        resenaId = Number(boton.dataset.id);
        form.reset();
        mostrarMensaje(error, "");
        modal.classList.add("modal-overlay--activo");
    }
    function cerrar() { modal.classList.remove("modal-overlay--activo"); }

    // Un solo listener sirve para las tarjetas que se crean después con innerHTML.
    document.addEventListener("click", e => {
        const boton = e.target.closest(".btn-reportar");
        if (boton) abrir(boton);
    });
    document.getElementById("btnCerrarReporte").addEventListener("click", cerrar);
    document.getElementById("btnCancelarReporte").addEventListener("click", cerrar);
    modal.addEventListener("click", e => { if (e.target === modal) cerrar(); });

    form.addEventListener("submit", async function (e) {
        e.preventDefault();
        mostrarMensaje(error, "");
        const enviar = form.querySelector("button[type=submit]");
        enviar.disabled = true;
        try {
            await api("/api/resenas/" + resenaId + "/reportes", {
                method: "POST",
                body: {
                    motivo: document.getElementById("selectMotivo").value,
                    comentario: document.getElementById("inputDetalles").value.trim(),
                },
            });
            cerrar();
            botonOrigen.disabled = true;
            botonOrigen.title = "Reseña reportada";
            toast.hidden = false;
            clearTimeout(temporizador);
            temporizador = setTimeout(() => { toast.hidden = true; }, 6000);
        } catch (ex) {
            // 422: reseña propia o ya reportada; 404: ya no existe; 400: motivo inválido.
            mostrarMensaje(error, ex.detalle);
        } finally {
            enviar.disabled = false;
        }
    });
});