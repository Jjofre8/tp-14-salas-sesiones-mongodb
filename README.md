# TP 14 - Reservas con autenticación y sesiones

**Módulo 3 - Desarrollo Back-end con Node.js**

**UNCA - Universidad Nacional de Catamarca**

**Alumno:** Julián Zalazar Jofre

## 1. Introducción

Este trabajo práctico continúa el desarrollo del TP13,
incorporando registro de usuarios, autenticación,
inicio y cierre de sesión y protección de las operaciones
de escritura de reservas.

Se mantienen las funcionalidades anteriores de creación,
lectura, edición, modificación parcial, eliminación,
búsqueda, filtrado, ordenamiento y paginación.

Las consultas de reservas permanecen públicas.

## 2. Tecnologías utilizadas

- Node.js.
- Express.
- MongoDB Atlas Free.
- Mongoose.
- EJS.
- HTML y CSS.
- Morgan.
- bcryptjs 3.0.3.
- express-session 1.18.2.
- connect-mongo 5.1.0.
- ESLint.
- Prettier.

El proyecto utiliza CommonJS.

## 3. Instalación

Clonar el repositorio:

```powershell
git clone https://github.com/Jjofre8/tp-14-salas-sesiones-mongodb.git
```

Ingresar al proyecto:

```powershell
cd tp-14-salas-sesiones-mongodb
```

Instalar las dependencias:

```powershell
npm ci
```

Crear el archivo privado de configuración:

```powershell
Copy-Item .env.example .env
```

## 4. Variables de entorno

El archivo .env.example contiene los siguientes marcadores:

```dotenv
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb+srv://USUARIO:CLAVE@HOST/reservas_salas_u14?retryWrites=true&w=majority
SESSION_SECRET=
```

Completar las credenciales de MongoDB Atlas en el archivo
.env privado.

Generar el secreto de sesión:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Guardar el resultado en SESSION_SECRET.

El secreto debe permanecer estable entre reinicios para
permitir la recuperación de las sesiones existentes.

No publicar el archivo .env ni las credenciales.

## 5. Configuración de MongoDB

| Elemento | Valor |
| --- | --- |
| Base de datos | reservas_salas_u14 |
| Colección de reservas | reservas |
| Colección de usuarios | usuarios |
| Colección de sesiones | sesiones |
| Puerto | 3000 |

Se conserva la solución DNS de las unidades anteriores.

El almacén de sesiones utiliza el cliente de MongoDB
ya conectado mediante Mongoose.

No se utiliza MemoryStore ni se crea una segunda
conexión mediante una URI duplicada.

## 6. Ejecución

Comprobar la conexión:

```powershell
node --env-file=.env scripts/comprobar-conexion.js
```

Verificar el código:

```powershell
npm run check
```

Iniciar el servidor:

```powershell
npm start
```

Dirección principal:

<http://localhost:3000>

## 7. Organización del proyecto

```text
src/
├── config/
│   ├── base-datos.js
│   ├── entorno.js
│   └── sesion.js
├── controladores/
│   ├── auth.js
│   ├── reservas.js
│   └── reservas-api.js
├── middleware/
│   ├── autenticacion.js
│   ├── reservas.js
│   └── solicitudes.js
├── modelos/
│   ├── reserva.js
│   └── usuario.js
├── rutas/
│   ├── auth.js
│   ├── reservas.js
│   └── reservas-api.js
├── servicios/
│   ├── criterios-reservas.js
│   ├── reservas.js
│   └── usuarios.js
├── app.js
└── index.js

views/
├── auth/
│   ├── registro.ejs
│   ├── registrado.ejs
│   └── login.ejs
├── layouts/
├── reservas/
├── inicio.ejs
└── no-encontrado.ejs

public/
scripts/
```

Se conserva la separación entre rutas, controladores,
servicios, middlewares, modelos y vistas.

## 8. Modelo de usuarios

| Campo | Descripción |
| --- | --- |
| id | Identificador generado por MongoDB |
| email | Correo obligatorio y único |
| claveHash | Hash de la contraseña |

El correo electrónico se normaliza mediante trim
y conversión a minúsculas.

La contraseña debe tener al menos 12 caracteres
y no superar los 72 bytes.

La contraseña original no se almacena en MongoDB.

Se utiliza bcryptjs para generar el hash con un
factor de costo de 12.

El campo claveHash permanece oculto en las consultas
normales del modelo.

El índice único del correo se prepara antes de
iniciar el servidor.

## 9. Registro de usuarios

La aplicación permite registrar cuentas desde
la interfaz web y la API.

El servicio de usuarios es compartido por
ambas interfaces.

Respuestas:

- HTTP 201: registro correcto.
- HTTP 400: datos inválidos.
- HTTP 409: correo registrado anteriormente.

El registro de una cuenta no inicia sesión
automáticamente.

La respuesta pública contiene únicamente el
identificador y el correo del usuario.

## 10. Inicio de sesión

El servicio busca al usuario mediante su correo
electrónico y recupera el hash almacenado.

Se utiliza bcrypt.compare para verificar
la contraseña ingresada.

Cuando las credenciales son correctas:

1. Se regenera el identificador de sesión.
2. Se almacena el usuario público en la sesión.
3. Se guarda la sesión en MongoDB.
4. Se responde al cliente.

Las credenciales incorrectas generan HTTP 401
con un mensaje genérico.

Los datos con formato inválido generan HTTP 400.

## 11. Configuración de sesiones

| Propiedad | Valor |
| --- | --- |
| Nombre de cookie | reservas.sid |
| HttpOnly | true |
| SameSite | lax |
| Secure | true en producción |
| Duración | Una hora |
| Almacenamiento | MongoDB |
| Colección | sesiones |

En desarrollo local se utiliza HTTP con
NODE_ENV=development.

La sesión puede mantenerse después de reiniciar
Node.js si conserva su vigencia, el secreto y
la conexión a la misma base de datos.

## 12. Cierre de sesión

El cierre de sesión se realiza mediante POST.

Se destruye la sesión almacenada en el servidor
y se elimina la cookie del navegador o cliente.

La cuenta del usuario permanece registrada.

La API responde HTTP 204 sin cuerpo.

La interfaz web redirige al formulario de ingreso.

## 13. Protección de rutas

El middleware exigirSesion verifica la existencia
de un usuario autenticado antes de permitir
operaciones de escritura.

En la API, una solicitud sin sesión devuelve
HTTP 401 en formato JSON.

En la web, una solicitud protegida sin sesión
redirige mediante HTTP 303 a /auth/login.

La autenticación se comprueba antes de ejecutar
las validaciones de reservas y sus controladores.

Las consultas de reservas permanecen públicas.

En esta unidad cualquier usuario autenticado
puede realizar operaciones de escritura.

## 14. Rutas de autenticación web

| Método | Ruta | Funcionalidad |
| --- | --- | --- |
| GET | /auth/registro | Formulario de registro |
| POST | /auth/registro | Registrar usuario |
| GET | /auth/login | Formulario de ingreso |
| POST | /auth/login | Iniciar sesión |
| POST | /auth/salir | Cerrar sesión |

## 15. Rutas de autenticación API

| Método | Ruta | Funcionalidad |
| --- | --- | --- |
| POST | /api/auth/registro | Registrar usuario |
| POST | /api/auth/login | Iniciar sesión |
| GET | /api/auth/sesion | Consultar usuario autenticado |
| POST | /api/auth/salir | Cerrar sesión |

## 16. Rutas web de reservas

| Método | Ruta | Acceso |
| --- | --- | --- |
| GET | / | Público |
| GET | /reservas | Público |
| GET | /reservas/:id | Público |
| GET | /reservas/nueva | Autenticado |
| POST | /reservas | Autenticado |
| GET | /reservas/:id/editar | Autenticado |
| POST | /reservas/:id/editar | Autenticado |
| GET | /reservas/:id/estado | Autenticado |
| POST | /reservas/:id/estado | Autenticado |
| GET | /reservas/:id/eliminar | Autenticado |
| POST | /reservas/:id/eliminar | Autenticado |
| GET | /estado | Público |

## 17. Rutas API de reservas

| Método | Ruta | Acceso |
| --- | --- | --- |
| GET | /api/reservas | Público |
| GET | /api/reservas/consulta | Público |
| GET | /api/reservas/:id | Público |
| POST | /api/reservas | Autenticado |
| PUT | /api/reservas/:id | Autenticado |
| PATCH | /api/reservas/:id | Autenticado |
| DELETE | /api/reservas/:id | Autenticado |

La ruta /consulta se mantiene antes de /:id.

## 18. Continuidad de las consultas

Se conservan los criterios implementados en el TP13.

| Parámetro | Regla | Predeterminado |
| --- | --- | --- |
| q | Búsqueda literal, máximo 60 caracteres | Vacío |
| sala | Igualdad exacta, máximo 80 caracteres | Vacío |
| orden | estudiante, personas-asc o personas-desc | estudiante |
| pagina | Entero entre 1 y 1000 | 1 |
| limite | Entero entre 1 y 20 | 2 |

La búsqueda ignora mayúsculas y minúsculas,
pero conserva las diferencias de tildes.

Los caracteres especiales se interpretan como
texto literal.

La respuesta de /api/reservas/consulta mantiene
la siguiente estructura:

```json
{
  "datos": [],
  "pagina": 1,
  "limite": 2,
  "total": 0,
  "paginas": 0
}
```

El listado anterior y el detalle individual
conservan sus contratos.

## 19. Navegación web

La vista principal comparte el usuario de
la sesión mediante res.locals.

Cuando existe una sesión activa se muestra
el correo electrónico y las opciones para:

- Crear reservas.
- Editar reservas.
- Cambiar estados.
- Eliminar reservas.
- Cerrar sesión.

Cuando no existe una sesión activa se muestran
las opciones de registro e inicio de sesión.

Ocultar botones no reemplaza la protección
real mediante middleware.

## 20. Pruebas reproducibles de autenticación

Utilizar Postman o PowerShell con el servidor
ejecutándose en <http://localhost:3000>.

En Postman utilizar Authorization: No Auth.

Para registrar una cuenta de prueba enviar:

```http
POST /api/auth/registro
Content-Type: application/json
```

```json
{
  "email": "estudiante@example.com",
  "clave": "Aula-14-clave-demo"
}
```

Estas credenciales son exclusivamente ilustrativas.

Resultado esperado: HTTP 201.

Repetir el registro para comprobar HTTP 409.

Iniciar sesión mediante:

```http
POST /api/auth/login
Content-Type: application/json
```

Utilizar el mismo cuerpo JSON del registro.

Resultado esperado: HTTP 200 y cookie reservas.sid.

Consultar la sesión:

```http
GET /api/auth/sesion
```

Resultado esperado: HTTP 200 con id y email.

Cerrar sesión:

```http
POST /api/auth/salir
```

Resultado esperado: HTTP 204.

Consultar nuevamente la sesión.

Resultado esperado: HTTP 401.

## 21. Pruebas de protección de escrituras

Sin una sesión activa, intentar:

```http
POST /api/reservas
PUT /api/reservas/ID_REAL
PATCH /api/reservas/ID_REAL
DELETE /api/reservas/ID_REAL
```

Resultado esperado: HTTP 401 en todos los casos,
sin modificar los documentos.

Desde el navegador intentar acceder a:

```text
/reservas/nueva
/reservas/ID_REAL/editar
/reservas/ID_REAL/estado
/reservas/ID_REAL/eliminar
```

Resultado esperado: redirección al inicio de sesión.

Las consultas públicas deben continuar funcionando.

## 22. Prueba de persistencia de sesión

1. Registrar un usuario e iniciar sesión.
2. Comprobar que aparece su correo electrónico.
3. Detener el servidor con Ctrl+C.
4. Iniciar nuevamente con npm start.
5. Actualizar la página del navegador.
6. Comprobar que la sesión permanece activa.
7. Cerrar sesión y verificar que deja de estar disponible.

La prueba debe realizarse con el mismo secreto
y la misma base de datos.

## 23. Registro de comprobaciones

Fecha de comprobaciones: 17/12/2026.

| Prueba | Resultado esperado | Resultado observado |
| --- | --- | --- |
| Conexión a MongoDB | Servidor iniciado | Correcto |
| Registro web | Cuenta registrada | Correcto |
| Login web | Sesión activa | Correcto |
| Login API | 200 y usuario público | Correcto |
| Credenciales incorrectas | Rechazo 401 | Correcto |
| Consulta de sesión API | Mismo usuario | Correcto |
| Consulta sin sesión | Rechazo 401 | Correcto |
| Reinicio del servidor | Sesión persistente | Correcto |
| Logout API | 204 | Funcionamiento informado correcto |
| Escrituras sin sesión | Rechazo 401 o redirección 303 | Funcionamiento informado correcto |
| CRUD autenticado | Operaciones permitidas | Funcionamiento informado correcto |
| Consultas públicas | Acceso sin sesión | Funcionamiento informado correcto |

Las comprobaciones fueron realizadas localmente.

Los resultados informados de forma general no incluyen
un registro individual de cada respuesta HTTP.

No se publican contraseñas, hashes, cookies ni
datos personales utilizados durante las pruebas.

## 24. Preguntas de la consigna

### ¿Qué se guarda en usuarios y en sesiones?

En usuarios se guarda el correo electrónico y el
hash de la contraseña.

En sesiones se almacena la información necesaria
para recuperar la sesión activa, incluido el
identificador y correo del usuario autenticado.

### ¿Por qué no comparamos dos hashes nuevos?

bcrypt utiliza una sal aleatoria al generar cada hash.

Por ese motivo una misma contraseña puede producir
hashes diferentes.

Se utiliza bcrypt.compare para verificar la contraseña
contra el hash previamente almacenado.

### ¿Qué envía la cookie?

La cookie envía el identificador de sesión firmado.

Permite que el servidor recupere la sesión almacenada
en MongoDB sin enviar la contraseña en cada solicitud.

### ¿Por qué registrar no inicia sesión?

El registro crea la cuenta.

El inicio de sesión es una operación independiente
que comprueba las credenciales y genera una sesión.

### ¿Qué se invalida al salir?

Se destruye la sesión actual y se elimina su cookie.

La cuenta permanece registrada y puede volver
a iniciar sesión posteriormente.

### ¿Por qué el navegador y Postman pueden tener sesiones diferentes?

Cada cliente administra sus propias cookies.

Iniciar sesión en el navegador no significa que
Postman tenga acceso a esa misma sesión.

## 25. Calidad del código

Aplicar formato:

```powershell
npm run format
```

Comprobar formato y ESLint:

```powershell
npm run check
```

## 26. Seguridad y alcance

No se deben publicar:

- Archivos .env.
- Credenciales de MongoDB.
- Contraseñas reales.
- Cookies de sesión.
- Hashes de contraseñas.
- SESSION_SECRET.
- node_modules.

En esta unidad no se implementan JWT, roles,
permisos por propiedad, recuperación de contraseña,
protección CSRF ni límites de intentos.

Estas funcionalidades quedan fuera del alcance
del TP14.

El proyecto está destinado al aprendizaje
y a la ejecución local.

## 27. Conclusión

El TP14 incorpora autenticación y sesiones persistentes
al sistema de reservas desarrollado en las unidades
anteriores.

Se comparten los servicios de autenticación entre
la web y la API, se protegen las escrituras mediante
middleware y se conservan las consultas públicas.

Se mantiene la arquitectura por capas y la
persistencia de datos mediante MongoDB Atlas.

## 28. Repositorio

<https://github.com/Jjofre8/tp-14-salas-sesiones-mongodb>
