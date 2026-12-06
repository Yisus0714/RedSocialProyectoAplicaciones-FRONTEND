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
├── perfil.html           Mi Perfil
├── perfil-publico.html   Perfil de otro usuario (perfil-publico.html?u=usuario)
├── configuracion.html    Configura tu cuenta
├── css/                  Estilos (los mismos que tenía el proyecto)
├── img/logo.png
└── js/
    ├── config.js         API_URL del backend
    ├── api.js            fetch común, token JWT y utilidades
    ├── layout.js         Menú móvil y cerrar sesión
    └── login.js, registro.js, feed.js, catalogo.js, perfil.js, perfil-publico.js, configuracion.js
~~~

## Sesión

`login.js` manda `POST /api/sesiones` y guarda el token en `localStorage`. Las peticiones protegidas lo mandan como `Authorization: Bearer <token>`. Si la API responde 401, se borra el token y se regresa a `login.html`. "Cerrar sesión" en el menú borra el token.

## Qué consume cada página

| Página | Endpoints |
|---|---|
| login.html | `POST /api/sesiones` |
| registro.html | `POST /api/usuarios` |
| index.html | `GET /api/usuarios/me` |
| catalogo.html | `GET /api/categorias`, `GET /api/lugares?query=&categoria=&orden=` |
| perfil.html | `GET /api/usuarios/me`, `GET /api/resenas?autor=`, `PATCH /api/resenas/{id}`, `DELETE /api/resenas/{id}` |
| perfil-publico.html | `GET /api/usuarios/{username}` |
| configuracion.html | `GET /api/usuarios/me`, `PATCH /api/usuarios/me` |

Las reseñas del feed, el modal "Crear reseña", las estadísticas y listas de seguidores/seguidos, y el contenido del perfil público siguen con los datos de ejemplo que ya tenía el proyecto (pendiente del integrante 1).
