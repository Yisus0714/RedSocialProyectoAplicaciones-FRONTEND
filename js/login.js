/**
 * Iniciar sesión: POST /api/sesiones -> { token }. El token se guarda en localStorage
 * y se manda como "Authorization: Bearer ..." en las peticiones protegidas.
 */
document.addEventListener("DOMContentLoaded", function () {
    // Si ya hay sesión, no tiene caso mostrar el login.
    if (usuarioActual()) {
        location.href = "index.html";
        return;
    }

    const form = document.getElementById("formLogin");
    const error = document.getElementById("errorLogin");
    const aviso = document.getElementById("avisoLogin");

    if (parametroUrl("registrado") !== null) {
        mostrarMensaje(aviso, "Cuenta creada. Ya puedes iniciar sesión.");
    }

    form.addEventListener("submit", async function (e) {
        e.preventDefault();
        mostrarMensaje(error, "");
        const username = form.username.value.trim();
        const password = form.password.value;
        if (!username || !password) {
            mostrarMensaje(error, "Escribe tu usuario y contraseña.");
            return;
        }

        const boton = form.querySelector("button[type=submit]");
        boton.disabled = true;
        try {
            const respuesta = await api("/api/sesiones", {
                method: "POST",
                body: { username, password },
                redirigirSi401: false,
            });
            guardarToken(respuesta.token);
            location.href = "index.html";
        } catch (ex) {
            mostrarMensaje(error, ex.status === 401 ? "Usuario o contraseña incorrectos." : ex.detalle);
        } finally {
            boton.disabled = false;
        }
    });
});
