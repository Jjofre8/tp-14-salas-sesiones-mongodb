function exigirSesion(req, res, next) {
  if (req.session?.usuario) {
    return next();
  }

  if (req.originalUrl.startsWith("/api/")) {
    return res.status(401).json({
      error: "Debés iniciar sesión para realizar esta operación.",
    });
  }

  return res.redirect(303, "/auth/login");
}

module.exports = {
  exigirSesion,
};
