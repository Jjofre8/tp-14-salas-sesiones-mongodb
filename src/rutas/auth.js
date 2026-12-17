const express = require("express");

const auth = require("../controladores/auth");

function crearRouterAuth() {
  const router = express.Router();

  router.get("/registro", auth.mostrarRegistro);

  router.post("/registro", auth.registrar);

  router.get("/login", auth.mostrarLogin);

  router.post("/login", auth.ingresar);

  router.post("/salir", auth.salir);

  return router;
}

function crearRouterAuthApi() {
  const router = express.Router();

  router.post("/registro", auth.registrar);

  router.post("/login", auth.ingresar);

  router.get("/sesion", auth.verSesion);

  router.post("/salir", auth.salir);

  return router;
}

module.exports = {
  crearRouterAuth,
  crearRouterAuthApi,
};
