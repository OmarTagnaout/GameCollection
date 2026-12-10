// Rutas de la aplicación
var express = require('express');
var createError = require('http-errors');
var router = express.Router();
var data = require('../data/dataProvider');
var Auth = require('../middleware/auth');

// Etiquetas en español para los estados de las copias (en el JSON están en inglés)
const ESTADOS = { fine: 'Bueno', damaged: 'Dañado', lost: 'Perdido' };

// Página de inicio: muestra los 5 primeros juegos del catálogo como "recientes"
router.get('/', function(req, res) {
  const games = data.getGames().slice(0, 5);
  res.render('index', { games });
});

// Página de contacto
router.get('/contacto', function(req, res) {
  res.render('contacto');
});

// Formulario de login. Si ya hay sesión, vamos directamente a la colección.
// Si llega ?error=1 (por un intento fallido), mostramos el mensaje.
router.get('/login', function(req, res) {
  if (req.session.logged) {
    return res.redirect('/coleccion');
  }
  const error = req.query.error ? 'Usuario o contraseña incorrectos.' : null;
  res.render('login', { error });
});

// Procesa el formulario de login.
// Desde un POST nunca renderizamos: siempre redirigimos.
router.post('/login', function(req, res) {
  const { username, password } = req.body;
  const user = data.validateUser(username, password);

  if (user) {
    // Guardamos en la sesión quién es y que está autenticado
    req.session.user = user.username;
    req.session.name = user.name;
    req.session.logged = true;
    return res.redirect('/coleccion');
  }

  // Credenciales incorrectas: volvemos al login con un aviso
  res.redirect('/login?error=1');
});

// Cierra la sesión y vuelve al inicio
router.get('/logout', function(req, res) {
  req.session.destroy(function() {
    res.redirect('/');
  });
});

// Colección del usuario autenticado (protegida por Auth).
// Solo se piden al módulo de datos las copias de req.session.user,
// así nadie puede ver las de otro usuario.
router.get('/coleccion', Auth, function(req, res) {
  const coleccion = data.getCollection(req.session.user);
  res.render('coleccion', { coleccion, estados: ESTADOS });
});

// Ficha pública de un videojuego (no requiere sesión).
// Muestra solo los datos del catálogo; las copias del usuario están en /copia/:id.
router.get('/juego/:id', function(req, res, next) {
  const id = Number(req.params.id);
  const game = data.getGameById(id);

  // Si el juego no existe, respondemos con un 404
  if (!game) {
    return next(createError(404));
  }

  // Si hay sesión, comprobamos si el usuario tiene copias de este juego
  // para ofrecerle el enlace a su detalle (/copia/:id)
  const tieneCopias = req.session.logged
    ? Boolean(data.getCopyDetail(req.session.user, id))
    : false;

  res.render('juego', { game, tieneCopias });
});

// Detalle de un juego y de las copias del usuario (protegida por Auth).
// :id es el id del juego, que llega por la URL como texto y lo convertimos a número.
router.get('/copia/:id', Auth, function(req, res, next) {
  const id = Number(req.params.id);
  const detalle = data.getCopyDetail(req.session.user, id);

  // Si no existe o el usuario no tiene copias de ese juego, respondemos con un 404
  if (!detalle) {
    return next(createError(404));
  }

  res.render('copia', { game: detalle.game, copies: detalle.copies, estados: ESTADOS });
});

module.exports = router;