/**
 * Configura tu cuenta:
 *  - GET /api/usuarios/me    -> llena el formulario
 *  - PATCH /api/usuarios/me  -> guarda nombres, apellidos, fechaNacimiento y genero
 */
document.addEventListener("DOMContentLoaded", function () {
    if (!requerirSesion()) return;

    const form = document.getElementById("formConfiguracion");
    const aviso = document.getElementById("avisoConfiguracion");
    const error = document.getElementById("errorConfiguracion");

    function llenar(perfil) {
        form.nombres.value = perfil.nombres || "";
        form.apellidos.value = perfil.apellidos || "";
        if (perfil.fechaNacimiento) {
            form.fechaNacimiento.type = "date";
            form.fechaNacimiento.value = perfil.fechaNacimiento;
        }
        form.querySelectorAll("input[name=genero]").forEach(r => { r.checked = r.value === perfil.genero; });
    }

    async function cargar() {
        try {
            llenar(await api("/api/usuarios/me"));
        } catch (ex) {
            mostrarMensaje(error, ex.detalle);
        }
    }

    form.addEventListener("submit", async function (e) {
        e.preventDefault();
        mostrarMensaje(aviso, "");
        mostrarMensaje(error, "");

        const genero = form.querySelector("input[name=genero]:checked");
        const datos = {
            nombres: form.nombres.value.trim(),
            apellidos: form.apellidos.value.trim(),
            fechaNacimiento: form.fechaNacimiento.value,
            genero: genero ? genero.value : null,
        };
        if (!datos.nombres || !datos.apellidos || !datos.fechaNacimiento || !datos.genero) {
            mostrarMensaje(error, "Completa todos los campos.");
            return;
        }

        const boton = form.querySelector("button[type=submit]");
        boton.disabled = true;
        try {
            llenar(await api("/api/usuarios/me", { method: "PATCH", body: datos }));
            mostrarMensaje(aviso, "Cambios guardados ✔");
        } catch (ex) {
            mostrarMensaje(error, ex.detalle);
        } finally {
            boton.disabled = false;
        }
    });

    cargar();
});
