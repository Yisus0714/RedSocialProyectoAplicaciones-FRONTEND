# The Spot - Frontend

Sitio para clientes de The Spot (red social de reseñas de lugares). Es HTML, CSS y JavaScript Vanilla que consume con `fetch` la API REST del proyecto **the-spot-backend**.

## Qué se necesita

- El backend corriendo en `http://localhost:8080` (ver el README del backend).
- Un servidor estático para abrir las páginas. No abrir los HTML con doble clic (`file://`), porque el navegador bloquea las peticiones.

## Cómo ejecutarlo

Opción 1, VS Code: instalar la extensión **Live Server**, abrir esta carpeta y dar clic en "Go Live". Abre en `http://127.0.0.1:5500`.

Opción 2, terminal (desde esta carpeta):

~~~powershell
python -m http.server 5500
~~~

o

~~~powershell
npx serve -l 5500
~~~

Después entrar a `http://localhost:5500/login.html`. Usuario de prueba: `regiiniita` / `Usuario123!`.

Si el frontend corre en un puerto distinto de 5500, hay que agregarlo en `app.frontend.url` del backend (CORS). Si el backend corre en otra dirección, cambiar `API_URL` en `js/config.js`.

## Estructura

~~~
the-spot-frontend/
├── index.html            Inicio (feed)
├── login.html            Iniciar sesión
├── registro.html         Registro
├── catalogo.html         Catálogo de lugares
├── lugar.html            Detalle de un lugar (lugar.html?id=1)
├── perfil.html           Mi Perfil
├── perfil-publico.html   Perfil de otro usuario (perfil-publico.html?u=usuario)
├── configuracion.html    Configura tu cuenta
├── css/                  Estilos (los mismos que tenía el proyecto)
├── img/logo.png
└── js/
    ├── config.js         API_URL del backend
    ├── api.js            fetch común, token JWT y utilidades
    ├── layout.js         Menú móvil y cerrar sesión
    └── login.js, registro.js, feed.js, catalogo.js, lugar.js, perfil.js, perfil-comun.js, perfil-publico.js,
        configuracion.js, reportar.js
~~~

## Sesión

`login.js` manda `POST /api/sesiones` y guarda el token en `localStorage`. Las peticiones protegidas lo mandan como `Authorization: Bearer <token>`. Si la API responde 401, se borra el token y se regresa a `login.html`. "Cerrar sesión" en el menú borra el token.

## Qué consume cada página

| Página | Endpoints |
|---|---|
| login.html | `POST /api/sesiones` |
| registro.html | `POST /api/usuarios` |
| index.html | `GET /api/usuarios/me`, `GET /api/resenas?seguidoPor=`, `GET /api/lugares`, `POST /api/resenas`, `POST /api/resenas/{id}/reportes` |
| catalogo.html | `GET /api/categorias`, `GET /api/lugares?query=&categoria=&orden=` |
| lugar.html | `GET /api/lugares/{id}`, `GET /api/resenas?lugarId=`, `POST /api/resenas`, `POST /api/resenas/{id}/reportes` |
| perfil.html | `GET /api/usuarios/me`, `GET /api/resenas?autor=`, `GET /api/usuarios/{username}/seguidores`, `GET /api/usuarios/{username}/seguidos`, `DELETE /api/usuarios/me/seguidos/{username}`, `PATCH /api/resenas/{id}`, `DELETE /api/resenas/{id}` |
| perfil-publico.html | `GET /api/usuarios/{username}`, `GET /api/resenas?autor=`, `GET /api/usuarios/{username}/seguidores`, `GET /api/usuarios/{username}/seguidos`, `PUT` y `DELETE /api/usuarios/me/seguidos/{username}`, `POST /api/resenas/{id}/reportes` |
| configuracion.html | `GET /api/usuarios/me`, `PATCH /api/usuarios/me`, `PUT` y `DELETE /api/usuarios/me/foto` |

Todas las páginas consumen la API del backend; el feed, el modal "Crear reseña", las estadísticas, las listas de seguidores y seguidos y el perfil público ya no usan datos de ejemplo.