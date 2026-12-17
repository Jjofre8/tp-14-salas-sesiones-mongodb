const express = require("express");

const {
  validarReservaApi,
  validarReemplazoApi,
  validarParcialApi,
} = require("../middleware/reservas");

const { exigirSesion } = require("../middleware/autenticacion");

function crearRouterReservasApi(controlador) {
  const router = express.Router();

  router.get("/", controlador.listar);

  router.get("/consulta", controlador.consulta);

  router.get("/:id", controlador.detalle);

  router.post("/", exigirSesion, validarReservaApi, controlador.crear);

  router.put("/:id", exigirSesion, validarReemplazoApi, controlador.reemplazar);

  router.patch(
    "/:id",
    exigirSesion,
    validarParcialApi,
    controlador.modificarParcialmente
  );

  router.delete("/:id", exigirSesion, controlador.eliminar);

  return router;
}

module.exports = crearRouterReservasApi;
