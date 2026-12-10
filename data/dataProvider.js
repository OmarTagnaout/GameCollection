// Módulo de acceso a datos: lee los archivos JSON y ofrece funciones a las rutas.
// Las rutas NUNCA leen los JSON directamente: siempre pasan por este módulo.
const fs = require('fs');
const path = require('path');

// Rutas absolutas de los archivos de datos (están en la misma carpeta que este módulo)
const RUTA_GAMES = path.join(__dirname, 'games.json');
const RUTA_USERS = path.join(__dirname, 'users.json');

// Lee un archivo JSON y lo convierte en un array/objeto de JavaScript
function leerJSON(ruta) {
  const texto = fs.readFileSync(ruta, 'utf8');
  return JSON.parse(texto);
}

// Devuelve todos los videojuegos
function getGames() {
  return leerJSON(RUTA_GAMES);
}

// Busca un videojuego por su id (numérico)
function getGameById(id) {
  return getGames().find((game) => game.id === id);
}

// Devuelve todos los usuarios
function getUsers() {
  return leerJSON(RUTA_USERS);
}

// Comprueba usuario y contraseña.
// Si son correctos devuelve el usuario; si no, devuelve undefined.
function validateUser(username, password) {
  return getUsers().find(
    (user) => user.username === username && user.password === password
  );
}

// Devuelve la colección de un usuario: un elemento por videojuego,
// con los datos del juego y la lista de copias que ESE usuario tiene.
function getCollection(username) {
  const user = getUsers().find((u) => u.username === username);
  if (!user) return [];

  // Map conserva el orden en el que aparecen los juegos en las copias
  const porJuego = new Map();

  for (const copy of user.copies) {
    // La primera vez que vemos un juego, buscamos sus datos y creamos su entrada
    if (!porJuego.has(copy.id_game)) {
      const game = getGameById(copy.id_game);
      if (!game) continue; // si el juego no existe en games.json, ignoramos la copia
      porJuego.set(copy.id_game, { ...game, copies: [] });
    }
    // Añadimos la copia a la lista de ese juego
    porJuego.get(copy.id_game).copies.push({
      status: copy.status,
      format: copy.format
    });
  }

  return [...porJuego.values()];
}

// Devuelve el juego y las copias que el usuario tiene de él.
// Si el usuario no tiene ninguna copia de ese juego, devuelve null.
function getCopyDetail(username, idGame) {
  const item = getCollection(username).find((g) => g.id === idGame);
  if (!item) return null;

  // Separamos las copias del resto de datos del juego
  const { copies, ...game } = item;
  return { game, copies };
}

module.exports = { getGames, getGameById, validateUser, getCollection, getCopyDetail };