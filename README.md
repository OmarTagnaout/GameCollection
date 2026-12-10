# GameCollection

Aplicación web para gestionar una colección de videojuegos con soporte para varios usuarios. Cada usuario inicia sesión, ve únicamente sus propias copias (formato y estado) y accede al detalle de cada una.

Proyecto académico de CESUR (2º DAW), realizado en equipo de 2 personas.

> **Estado actual: Entrega 2** (dinamización con EJS, datos en JSON, autenticación y sesiones). La Entrega 1 (historias de usuario y navegación estática) se mantiene como base.

## Enlaces

- **Aplicación desplegada:** https://gamecollection-x2lk.onrender.com/
- **Vídeo demostrativo:** (añadir enlace)
- **Repositorio:** (añadir enlace)

> La aplicación está en el plan gratuito de Render: si lleva un rato sin usarse, la primera carga puede tardar cerca de un minuto, y las sesiones iniciadas se pierden al reiniciarse el servidor.

## Autores

- Omar Tagnaout
- Francisco Rojo

## Tecnologías

- **Node.js** y **Express 5** (estructura generada con `express-generator`)
- **EJS** como motor de plantillas, con partials para la cabecera y el pie
- **express-session** para el control de sesiones
- Persistencia en archivos **JSON**, a través de un módulo propio (`dataProvider.js`)
- **HTML5**, **CSS3** (variables, anidamiento nativo, un archivo por componente) y **JavaScript** del navegador

## Instalación y ejecución

1. Clona el repositorio:
   ```bash
   git clone <URL-del-repositorio>
   cd GameCollection
   ```
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Arranca el servidor:
   ```bash
   npm start
   ```
4. Abre http://localhost:3000 en el navegador.

El puerto es el 3000 por defecto, o el que indique la variable de entorno `PORT` (así lo asigna Render). Opcionalmente, la clave de las sesiones se puede definir con `SESSION_SECRET`.

## Usuarios de prueba

| Usuario | Nombre | Contraseña |
|---|---|---|
| `omar` | Omar Tagnaout | 1234 |
| `francisco` | Francisco Rojo | 5678 |

## Páginas y rutas

| Ruta | Acceso | Descripción |
|---|---|---|
| `/` | Público | Presentación de la aplicación y listado de videojuegos recientes, leído de `games.json`; cada juego enlaza a su ficha |
| `/juego/:id` | Público | Ficha de un videojuego con los datos del catálogo (estudio, género, año y descripción) |
| `/contacto` | Público | Formulario de contacto (envío simulado) |
| `/login` | Público | Formulario de inicio de sesión. `POST /login` valida las credenciales con `users.json` |
| `/logout` | Con sesión | Cierra la sesión y vuelve al inicio |
| `/coleccion` | **Protegida** | Listado de los videojuegos del usuario autenticado, con el formato y el estado de cada copia |
| `/copia/:id` | **Protegida** | Detalle de un videojuego (`:id` es el id del juego) y de las copias que tiene el usuario |
| Cualquier otra | Público | Página de error (404) |

Si un usuario sin sesión intenta entrar en una ruta protegida, se le redirige a `/login`. Si un usuario pide en `/copia/:id` un juego del que no tiene copias, o en `/juego/:id` un juego que no existe, recibe un 404.

## Estructura del proyecto

```text
GameCollection/
├── app.js                    Configuración de Express (vistas, sesiones, middlewares, rutas y errores)
├── bin/
│   └── www                   Arranque del servidor HTTP
├── routes/
│   └── index.js              Rutas de la aplicación
├── middleware/
│   └── auth.js               Middleware de autenticación (protege rutas)
├── data/
│   ├── dataProvider.js       Único módulo que lee los JSON
│   ├── games.json            Catálogo de videojuegos
│   └── users.json            Usuarios, credenciales y copias de cada uno
├── views/                    Plantillas EJS
│   ├── partials/
│   │   ├── header.ejs        Cabecera y menú (cambia según haya sesión)
│   │   └── footer.ejs        Pie de página
│   ├── index.ejs
│   ├── juego.ejs
│   ├── login.ejs
│   ├── contacto.ejs
│   ├── coleccion.ejs
│   ├── copia.ejs
│   └── error.ejs
├── docs/
│   └── historias-usuario.md
├── public/                   Archivos estáticos que descarga el navegador
│   ├── stylesheets/          CSS dividido por componentes
│   │   ├── style.css         Importa el resto de hojas de estilo
│   │   ├── variables.css
│   │   ├── base.css
│   │   ├── header.css
│   │   ├── hero.css
│   │   ├── steps.css
│   │   ├── games.css
│   │   ├── forms.css
│   │   ├── copia.css
│   │   ├── not-found.css
│   │   └── footer.css
│   └── javascripts/
│       └── app.js            JavaScript del navegador
├── AGENTS.md
├── package.json
└── README.md
```

Nota: hay dos `app.js`. El de la raíz configura el **servidor**; el de `public/javascripts/` se ejecuta en el **navegador**.

## Modelo de datos

**`games.json`**: un array de videojuegos con `id` (numérico), `title`, `genre`, `year`, `developer`, `description` e `image` (URL de la portada).

**`users.json`**: un array de usuarios con `username`, `name`, `password` y `copies`. Cada copia tiene:

```json
{ "id_game": 1, "status": "fine", "format": "Digital" }
```

- `id_game`: id del juego en `games.json`.
- `status`: `fine` (bueno), `damaged` (dañado) o `lost` (perdido).
- `format`: formato de la copia (por ejemplo, Físico o Digital).

Un usuario puede tener varias copias del mismo juego, y cada copia pertenece a un único usuario.

## Autenticación y sesiones

1. `POST /login` busca el usuario en `users.json` con `validateUser()`.
2. Si las credenciales son correctas, se guarda en la sesión (`req.session.user`, `req.session.name` y `req.session.logged = true`) y se redirige a `/coleccion`. Si no, se vuelve a `/login` con un aviso.
3. El middleware `Auth` protege `/coleccion` y `/copia/:id`: sin sesión, redirige a `/login`.
4. `res.locals.session` hace que la sesión esté disponible en las vistas, y por eso el menú muestra "Iniciar sesión" o "Mi colección" y "Cerrar sesión".
5. `/logout` destruye la sesión.
6. Aislamiento entre usuarios: las rutas solo piden al módulo de datos las copias de `req.session.user`, así que nadie puede ver las de otro usuario.

## Decisiones técnicas

- **Separación de responsabilidades:** `bin/www` arranca el servidor, `app.js` configura Express, `routes/` define las rutas, `middleware/` protege, `data/` accede a los datos y `views/` presenta.
- **Un único punto de acceso a los datos:** las rutas nunca leen los JSON directamente, siempre usan `dataProvider.js`.
- **Ficha pública y detalle protegido:** `/juego/:id` muestra solo datos del catálogo y es pública; `/copia/:id` muestra además las copias del usuario y exige sesión.
- **POST siempre con redirección:** el login no renderiza, redirige (evita reenvíos del formulario al recargar).
- **404 en lugar de 403:** si el juego existe pero el usuario no tiene copias, se responde con un 404 para no revelar qué tienen los demás.
- **Vistas reutilizables:** la cabecera y el pie son partials, con el menú condicionado a la sesión.
- **CSS por componentes** con variables en `variables.css`, y JavaScript del navegador con `querySelector` y `classList`.

## Diseño centrado en el usuario (DCU)

- **Facilidad de uso:** interfaz clara, formularios con etiquetas, y avisos de error y confirmación.
- **Intuitividad:** menú coherente que cambia según la sesión, página actual resaltada, cada juego de la portada enlaza a su ficha, enlace de vuelta a la colección en el detalle y botón de vuelta al inicio en la página de error.
- **Accesibilidad:** enlace "Saltar al contenido", foco visible con teclado, `label` asociado a cada campo, avisos con `aria-live`, HTML semántico, tabla de copias con `caption` y `scope`, estados indicados con texto (no solo con color), contraste suficiente y diseño adaptable a móvil.

## Historias de usuario

Están en [`docs/historias-usuario.md`](docs/historias-usuario.md).

## Limitaciones conocidas

- El formulario de contacto es una simulación: no envía nada.
- Las contraseñas están en texto plano en `users.json`, tal como plantea el enunciado. En un proyecto real irían cifradas con hash en una base de datos.
- Las sesiones se guardan en memoria: se pierden al reiniciar el servidor.
- Los datos se leen del JSON en cada petición y no hay altas, bajas ni modificaciones de copias.
