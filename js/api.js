
const CLAVE_TOKEN = "thespot_token";

/** Devuelve el token guardado o null. */
function obtenerToken() {
    return localStorage.getItem(CLAVE_TOKEN);
}

function guardarToken(token) {
    localStorage.setItem(CLAVE_TOKEN, token);
}

function cerrarSesion() {
    localStorage.removeItem(CLAVE_TOKEN);
    location.href = "login.html";
}

function usuarioActual() {
    const token = obtenerToken();
    if (!token) return null;
    try {
        const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
        const datos = JSON.parse(decodeURIComponent(escape(atob(base64))));
        if (datos.exp && datos.exp * 1000 < Date.now()) return null;
        return datos.sub;
    } catch (e) {
        return null;
    }
}

/** Para páginas privadas: si no hay sesión válida manda a login.html y devuelve null. */
function requerirSesion() {
    const username = usuarioActual();
    if (!username) {
        localStorage.removeItem(CLAVE_TOKEN);
        location.href = "login.html";
        return null;
    }
    return username;
}

/** Error de la API con el mensaje y los campos que manda ApiExceptionHandler. */
class ErrorApi extends Error {
    constructor(status, cuerpo) {
        super((cuerpo && cuerpo.mensaje) || "Ocurrió un error al conectar con el servidor.");
        this.status = status;
        this.campos = (cuerpo && cuerpo.campos) || null;
    }

    /** Primer mensaje de campo si existe; si no, el mensaje general. */
    get detalle() {
        if (this.campos) {
            const primero = Object.values(this.campos)[0];
            if (primero) return primero;
        }
        return this.message;
    }
}

/**
 * Hace una petición a la API.
 * Si body es un FormData (subida de archivos) se envía tal cual; si no, se envía como JSON.
 */
async function api(ruta, opciones = {}) {
    const { method = "GET", body, redirigirSi401 = true } = opciones;
    const headers = {};
    const token = obtenerToken();
    if (token) headers["Authorization"] = "Bearer " + token;

    const esFormData = body instanceof FormData;
    if (body !== undefined && !esFormData) headers["Content-Type"] = "application/json";

    let respuesta;
    try {
        respuesta = await fetch(API_URL + ruta, {
            method,
            headers,
            body: body === undefined ? undefined : (esFormData ? body : JSON.stringify(body)),
        });
    } catch (e) {
        throw new ErrorApi(0, { mensaje: "No se pudo conectar con el servidor. ¿Está encendido el backend?" });
    }

    let cuerpo = null;
    if (respuesta.status !== 204) {
        const texto = await respuesta.text();
        if (texto) {
            try { cuerpo = JSON.parse(texto); } catch (e) { cuerpo = null; }
        }
    }

    if (respuesta.status === 401 && redirigirSi401) {
        localStorage.removeItem(CLAVE_TOKEN);
        location.href = "login.html";
    }
    if (!respuesta.ok) throw new ErrorApi(respuesta.status, cuerpo);
    return cuerpo;
}

/**
 * Convierte la ruta de imagen que guarda el backend en una URL lista para <img src>.
 * - Las imágenes de Cloudinary ya son URLs completas; si se pasa `ancho` se pide una versión
 *   redimensionada y optimizada (formato y calidad automáticos), que carga mucho más rápido.
 * - Las rutas locales antiguas (/uploads/...) se resuelven contra el backend.
 */
function urlImagen(ruta, ancho) {
    if (!ruta) return null;
    if (/^https?:\/\//i.test(ruta)) {
        if (ancho && ruta.includes("res.cloudinary.com") && ruta.includes("/image/upload/")) {
            return ruta.replace("/image/upload/", `/image/upload/f_auto,q_auto,w_${ancho}/`);
        }
        return ruta;
    }
    return API_URL + (ruta.startsWith("/") ? "" : "/") + ruta;
}

/** Escapa texto para insertarlo con innerHTML sin riesgo. */
function escapar(valor) {
    return String(valor ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

/** "2026-10-01" -> "01/10/2026" */
function formatoFecha(iso) {
    if (!iso) return "";
    const [a, m, d] = String(iso).split("-");
    return `${d}/${m}/${a}`;
}

/** Cinco estrellas llenas o vacías con las clases del diseño. */
function estrellasHtml(calificacion) {
    let html = "";
    for (let i = 1; i <= 5; i++) {
        html += `<span class="estrella ${i <= calificacion ? "estrella--llena" : "estrella--vacia"}"></span>`;
    }
    return html;
}

/** SVG del avatar genérico. */
function avatarSvg(clase = "avatar avatar--sm", grosor = "1.5") {
    return `<svg class="${clase}" viewBox="0 0 24 24" fill="none" stroke="#7A7A7A" stroke-width="${grosor}">
        <circle cx="12" cy="8" r="4"></circle><path d="M4 20c0-4 4-6 8-6s8 2 8 6"></path></svg>`;
}

/** Foto de perfil si existe; si no, el avatar genérico. */
function avatarPerfil(fotoPerfil, clase = "avatar avatar--sm", grosor = "1.5") {
    const url = urlImagen(fotoPerfil, 300);
    return url
        ? `<img class="${clase}" src="${escapar(url)}" alt="Foto de perfil">`
        : avatarSvg(clase, grosor);
}


/** Muestra un mensaje en un elemento (o lo oculta si el texto está vacío). */
function mostrarMensaje(elemento, texto) {
    if (!elemento) return;
    elemento.textContent = texto || "";
    elemento.hidden = !texto;
}

/** Lee un parámetro de la URL actual. */
function parametroUrl(nombre) {
    return new URLSearchParams(location.search).get(nombre);
}
