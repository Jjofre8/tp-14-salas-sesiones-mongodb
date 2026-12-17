const express = require("express");

const {
  prepararAreaReservas,
  validarReserva,
  validarEdicionWeb,
  validarEstadoWeb,
} = require("../middleware/reservas");

const { exigirSesion } = require("../middleware/autenticacion");

function crearRouterReservas(controlador) {
  const router = express.Router();

  router.use(prepararAreaReservas);

  router.get("/", controlador.listar);

  router.get("/nueva", exigirSesion, controlador.nueva);

  router.get("/:id/editar", exigirSesion, controlador.editar);

  router.get("/:id/estado", exigirSesion, controlador.cambiarEstado);

  router.get("/:id/eliminar", exigirSesion, controlador.confirmarEliminacion);

  router.get("/:id", controlador.detalle);

  router.post("/", exigirSesion, validarReserva, controlador.crear);

  router.post(
    "/:id/editar",
    exigirSesion,
    validarEdicionWeb,
    controlador.guardarEdicion
  );

  router.post(
    "/:id/estado",
    exigirSesion,
    validarEstadoWeb,
    controlador.guardarEstado
  );

  router.post("/:id/eliminar", exigirSesion, controlador.eliminar);

  return router;
}

module.exports = crearRouterReservas;
