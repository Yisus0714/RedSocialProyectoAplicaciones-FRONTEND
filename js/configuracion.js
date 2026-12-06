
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
        form.biografia.value = perfil.biografia || "";
        document.getElementById("contadorBio").textContent = form.biografia.value.length;
        pintarFoto(perfil);
    }

    // ----- Foto de perfil -----
    const btnQuitar = document.getElementById("btnQuitarFoto");
    const inputFoto = document.getElementById("inputFoto");

    function pintarFoto(perfil) {
        document.getElementById("configAvatar").innerHTML = avatarPerfil(perfil.fotoPerfil, "avatar avatar--lg", "1.2");
        btnQuitar.hidden = !perfil.fotoPerfil;
    }

    form.biografia.addEventListener("input", () => {
        document.getElementById("contadorBio").textContent = form.biografia.value.length;
    });

    document.getElementById("btnCambiarFoto").addEventListener("click", () => inputFoto.click());

    inputFoto.addEventListener("change", async () => {
        const archivo = inputFoto.files[0];
        if (!archivo) return;
        mostrarMensaje(aviso, "");
        mostrarMensaje(error, "");
        if (archivo.size > 10 * 1024 * 1024) {
            mostrarMensaje(error, "La imagen no puede pasar de 10 MB.");
            inputFoto.value = "";
            return;
        }
        const datos = new FormData();
        datos.append("imagen", archivo);   // el nombre del campo debe ser "imagen"
        try {
            pintarFoto(await api("/api/usuarios/me/foto", { method: "PUT", body: datos }));
            mostrarMensaje(aviso, "Foto actualizada ✔");
        } catch (ex) {
            mostrarMensaje(error, ex.detalle);
        } finally {
            inputFoto.value = "";
        }
    });

    btnQuitar.addEventListener("click", async () => {
        mostrarMensaje(aviso, "");
        mostrarMensaje(error, "");
        try {
            pintarFoto(await api("/api/usuarios/me/foto", { method: "DELETE" }));
            mostrarMensaje(aviso, "Foto eliminada ✔");
        } catch (ex) {
            mostrarMensaje(error, ex.detalle);
        }
    });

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
            biografia: form.biografia.value.trim(),   // puede ir vacía para borrarla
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
