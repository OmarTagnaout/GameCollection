// Middleware de autenticación.
// Comprueba que haya un usuario en la sesión y que esté marcado como autenticado.
function Auth(req, res, next) {
    if (req.session.user && req.session.logged === true) {
      // Hay sesión válida: continuamos con la ruta
      return next();
    }
    // No hay sesión: redirigimos al login
    res.redirect('/login');
  }
  
  module.exports = Auth;