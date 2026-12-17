const servicioUsuarios = require("../servicios/usuarios");

const { nombreCookie, opcionesCookie } = require("../config/sesion");

function esApi(req) {
  return req.originalUrl.startsWith("/api/");
}

function obtenerEmail(req) {
  return typeof req.body?.email === "string" ? req.body.email : "";
}

function mostrarRegistro(req, res) {
  return res.render("auth/registro", {
    titulo: "Crear cuenta",
    errores: [],
    valores: {
      email: "",
    },
  });
}

function mostrarLogin(req, res) {
  return res.render("auth/login", {
    titulo: "Iniciar sesión",
    errores: [],
    valores: {
      email: "",
    },
  });
}

function responderError(req, res, error, vista, titulo) {
  if (![400, 401, 409].includes(error.status)) {
    throw error;
  }

  if (esApi(req)) {
    return res.status(error.status).json({
      error: error.message,
    });
  }

  return res.status(error.status).render(vista, {
    titulo,
    errores: [error.message],
    valores: {
      email: obtenerEmail(req),
    },
  });
}

async function registrar(req, res) {
  try {
    const usuario = await servicioUsuarios.registrar(req.body);

    if (esApi(req)) {
      return res.status(201).json({ usuario });
    }

    return res.status(201).render("auth/registrado", {
      titulo: "Cuenta registrada",
      cuenta: usuario,
    });
  } catch (error) {
    return responderError(req, res, error, "auth/registro", "Crear cuenta");
  }
}

async function ingresar(req, res) {
  let usuario;

  try {
    usuario = await servicioUsuarios.autenticar(req.body);
  } catch (error) {
    return responderError(req, res, error, "auth/login", "Iniciar sesión");
  }

  await new Promise((resolve, reject) => {
    req.session.regenerate((error) => {
      if (error) {
        return reject(error);
      }

      resolve();
    });
  });

  req.session.usuario = usuario;

  await new Promise((resolve, reject) => {
    req.session.save((error) => {
      if (error) {
        return reject(error);
      }

      resolve();
    });
  });

  if (esApi(req)) {
    return res.status(200).json({ usuario });
  }

  return res.redirect(303, "/reservas");
}

function verSesion(req, res) {
  if (!req.session.usuario) {
    return res.status(401).json({
      error: "No hay una sesión activa.",
    });
  }

  return res.status(200).json({
    usuario: req.session.usuario,
  });
}

async function salir(req, res) {
  await new Promise((resolve, reject) => {
    req.session.destroy((error) => {
      if (error) {
        return reject(error);
      }

      resolve();
    });
  });

  res.clearCookie(nombreCookie, opcionesCookie);

  if (esApi(req)) {
    return res.status(204).send();
  }

  return res.redirect(303, "/auth/login");
}

module.exports = {
  mostrarRegistro,
  mostrarLogin,
  registrar,
  ingresar,
  verSesion,
  salir,
};
