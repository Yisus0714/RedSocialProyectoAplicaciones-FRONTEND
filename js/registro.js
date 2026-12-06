/**
 * Registro: POST /api/usuarios con { username, email, password }.
 * Si todo sale bien manda a login.html con un aviso.
 */
document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("formRegistro");
    const error = document.getElementById("errorRegistro");

    form.addEventListener("submit", async function (e) {
        e.preventDefault();
        mostrarMensaje(error, "");

        const datos = {
            username: form.username.value.trim(),
            email: form.email.value.trim(),
            password: form.password.value,
        };
        if (!datos.username || !datos.email || !datos.password) {
            mostrarMensaje(error, "Revisa los datos del registro.");
            return;
        }

        const boton = form.querySelector("button[type=submit]");
        boton.disabled = true;
        try {
            await api("/api/usuarios", { method: "POST", body: datos, redirigirSi401: false });
            location.href = "login.html?registrado";
        } catch (ex) {
            mostrarMensaje(error, ex.detalle);
        } finally {
            boton.disabled = false;
        }
    });
});
