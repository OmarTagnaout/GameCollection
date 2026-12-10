# GameCollection
Aplicación web para gestionar una colección de videojuegos con soporte para varios usuarios.
Cada usuario inicia sesión, ve únicamente sus propias copias (formato y estado) y accede al detalle de cada una.
Es un proyecto educativo de CESUR (2º DAW) para aprender a usar Express, EJS, HTML5, CSS3 y JavaScript en el navegador.
Se realiza en equipo de 2 personas y hay que poder explicar y defender todo el código.

## Especificaciones técnicas
- HTML5
- CSS3
- Vanilla JavaScript
- Estructura del proyecto original creada con express-generator
- Plantillas EJS
- Persistencia en archivos JSON
- Sesiones con express-session

## Estructura del proyecto
- `bin/www`: arranque del servidor
- `app.js` (raíz): configuración de Express (vistas, sesiones, middlewares, rutas y errores)
- `routes/`: rutas de la aplicación
- `middleware/`: middlewares propios (`auth.js` protege las rutas que requieren sesión)
- `views/`: plantillas EJS; fragmentos reutilizables en `views/partials/`
- `data/`: `games.json`, `users.json` y el módulo `dataProvider.js` (única vía para leer los datos)
- `public/stylesheets/`: CSS dividido por componentes; `style.css` solo importa el resto
- `public/javascripts/app.js`: JavaScript del navegador (no confundir con el `app.js` de la raíz)
- `docs/`: historias de usuario

## Datos
- `games.json`: videojuegos con `id` (numérico), `title`, `genre`, `year`, `developer`, `description` e `image` (URL).
- `users.json`: usuarios con `username`, `name`, `password` y `copies`.
- Cada copia: `{ "id_game": 1, "status": "fine", "format": "Digital" }`.
- Estados de una copia: `fine`, `damaged`, `lost` (en las vistas se muestran en español).
- Un usuario nunca puede ver ni acceder a las copias de otro usuario.

## Rutas
- Públicas: `/`, `/juego/:id`, `/contacto`, `/login` (GET y POST) y `/logout`.
- Protegidas con el middleware `Auth`: `/coleccion` y `/copia/:id`.
- `/juego/:id` es la ficha pública de un juego (solo datos del catálogo); si el juego no existe, se responde con un 404.
- En `/copia/:id`, `:id` es el id del juego; si el usuario no tiene copias de él, se responde con un 404.

## Contenido
- Usa videojuegos reales y datos realistas.
- La interfaz está en español.
- Las imágenes van en el campo `image` de cada juego en `games.json` (URL). Mientras no haya portadas reales, se usan imágenes de ejemplo de https://picsum.photos

## Buenas prácticas
- Código y comentarios en español
- Comentar el código y las plantillas EJS para que se pueda entender y defender
- Usa vanilla JavaScript siempre
- Selecciona elementos con `querySelector` (nunca `getElementById`)
- Evita atributos de eventos en el HTML (nada de `onclick`)
- Usar siempre `classList` para cambiar clases
- Usar CSS anidado y variables (definidas en `variables.css`) siempre que sea posible
- Un archivo CSS por componente (header, footer, hero, formularios...)
- Desde un POST nunca se renderiza: siempre se redirige (`res.redirect`)
- Todo acceso a los JSON pasa por `dataProvider.js`, nunca directamente desde las rutas
- Las rutas del listado y del detalle de copias se protegen con el middleware de autenticación, que redirige a `/login`
- Accesibilidad: enlace "Saltar al contenido", foco visible, `label` asociado a cada campo, `aria-current` en el menú y HTML semántico
- Diseño adaptable a móvil
- No añadir dependencias nuevas sin avisar al equipo