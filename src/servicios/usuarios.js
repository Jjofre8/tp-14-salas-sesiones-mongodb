const bcrypt = require("bcryptjs");
const Usuario = require("../modelos/usuario");

function crearError(mensaje, estado) {
  const error = new Error(mensaje);
  error.status = estado;
  return error;
}

function convertirUsuario(usuario) {
  return {
    id: usuario._id.toString(),
    email: usuario.email,
  };
}

function validarCredenciales(datos) {
  if (
    !datos ||
    typeof datos !== "object" ||
    Array.isArray(datos) ||
    typeof datos.email !== "string" ||
    typeof datos.clave !== "string"
  ) {
    throw crearError("El email y la clave son obligatorios.", 400);
  }

  const email = datos.email.trim().toLowerCase();
  const clave = datos.clave;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw crearError("El correo electrónico no es válido.", 400);
  }

  if (clave.length < 12 || bcrypt.truncates(clave)) {
    throw crearError(
      "La clave debe tener al menos 12 caracteres y no superar los 72 bytes.",
      400
    );
  }

  return {
    email,
    clave,
  };
}

async function registrar(datos) {
  const { email, clave } = validarCredenciales(datos);

  const existente = await Usuario.findOne({ email });

  if (existente) {
    throw crearError("El correo electrónico ya está registrado.", 409);
  }

  const claveHash = await bcrypt.hash(clave, 12);

  try {
    const usuario = await Usuario.create({
      email,
      claveHash,
    });

    return convertirUsuario(usuario);
  } catch (error) {
    if (error.code === 11000) {
      throw crearError("El correo electrónico ya está registrado.", 409);
    }

    throw error;
  }
}

async function autenticar(datos) {
  const { email, clave } = validarCredenciales(datos);

  const usuario = await Usuario.findOne({ email }).select("+claveHash");

  if (!usuario) {
    throw crearError("Email o clave incorrectos.", 401);
  }

  const coincide = await bcrypt.compare(clave, usuario.claveHash);

  if (!coincide) {
    throw crearError("Email o clave incorrectos.", 401);
  }

  return convertirUsuario(usuario);
}

module.exports = {
  registrar,
  autenticar,
};
