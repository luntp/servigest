# Manual técnico — ServiGest

Documento de configuración, arquitectura y despliegue reproducible del sistema de gestión de solicitudes de servicios técnicos.

**Versión:** 1.0
**Repositorio:** `https://github.com/luntp/servigest`
**Stack:** React 19 + Vite · Node.js 20 + Express 5 · Prisma 6 · MySQL 8

---

## 1. Arquitectura

El sistema se organiza en tres bloques y el backend en cinco capas.

![Arquitectura](arquitectura.png)

| Capa | Carpeta | Responsabilidad |
|---|---|---|
| Rutas | `backend/src/routes` | Declaran los endpoints y aplican los middlewares |
| Middlewares | `backend/src/middlewares` | Verifican el token (`verificarToken`) y el rol (`requiereRoles`) |
| Componentes | `backend/src/components` | Controladores: reciben la petición y arman la respuesta HTTP |
| Servicios | `backend/src/services` | Reglas de negocio, validaciones y transiciones de estado |
| Repositorios | `backend/src/repositories` | Acceso a datos con Prisma, transacciones e historial |

Elementos transversales:

- `backend/src/config/config.js`: variables de entorno.
- `backend/src/database/prisma.js`: cliente de Prisma para el CRUD.
- `backend/src/database/pool.js`: pool de `mysql2` para los indicadores del dashboard.
- `backend/src/responses`: sobre uniforme de éxito y de error.

El frontend nunca accede a la base de datos: solo consume la API REST.

---

## 2. Requisitos

| Componente | Versión mínima |
|---|---|
| Node.js | 20.19 |
| npm | 10 |
| MySQL | 8.0 (o MariaDB 10.6) |
| Navegador | Chrome, Edge o Firefox actualizado |

El usuario de MySQL debe poder crear bases de datos.

---

## 3. Estructura del repositorio

```
servigest/
  backend/
    prisma/
      schema.prisma          Modelo de datos
      migrations/            Migración reproducible
      seed.js                Datos de prueba
    scripts/crear_base.js    Crea la base si no existe
    pruebas/                 Pruebas automatizadas
    src/                     API (rutas, middlewares, componentes, servicios, repositorios)
  frontend/
    pruebas/                 Pruebas del frontend
    src/                     Aplicación React
  docs/                      Diagramas, contrato OpenAPI y documentación
```

---

## 4. Variables de entorno

Archivo `backend/.env` (no se versiona). Se parte de `backend/.env.example`.

| Variable | Ejemplo | Uso |
|---|---|---|
| `DATABASE_URL` | `mysql://root:1234@localhost:3306/servigest_db` | Cadena que usa Prisma |
| `DB_HOST` | `localhost` | Host para `mysql2` |
| `DB_PORT` | `3306` | Puerto para `mysql2` |
| `DB_USER` | `root` | Usuario de MySQL |
| `DB_PASSWORD` | `1234` | Clave de MySQL |
| `DB_NAME` | `servigest_db` | Nombre de la base |
| `PORT` | `3000` | Puerto de la API |
| `CORS_ORIGIN` | `http://localhost:5173` | Origen permitido |
| `JWT_SECRET` | cadena larga y aleatoria | Firma de los tokens |
| `JWT_EXPIRACION` | `8h` | Vigencia del token |

`DATABASE_URL` y las variables `DB_*` deben apuntar al mismo servidor y a la misma base.

Si la clave contiene `@`, `:` o `/`, se escribe codificada en la URL (`@` → `%40`).

Frontend opcional: `frontend/.env` con `VITE_API_URL=http://localhost:3000/api`.

---

## 5. Instalación y ejecución local

### Backend

```bash
cd backend
npm install
copy .env.example .env
npm run setup
npm run dev
```

`npm run setup` ejecuta, en orden:

1. `node scripts/crear_base.js` — crea la base si no existe.
2. `prisma migrate deploy` — aplica la migración versionada.
3. `prisma generate` — regenera el cliente de Prisma.
4. `node prisma/seed.js` — carga los datos de prueba.

Verificación: `GET http://localhost:3000/api/salud` debe devolver `{"api":"ok","base":"ok"}`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Abrir `http://localhost:5173`.

### Scripts disponibles

| Comando | Dónde | Qué hace |
|---|---|---|
| `npm run dev` | backend | API con recarga automática |
| `npm start` | backend | API sin recarga |
| `npm run setup` | backend | Base, migración, cliente y datos |
| `npm run seed` | backend | Recarga los datos de prueba |
| `npm run pruebas` | backend | Pruebas automatizadas |
| `npm run dev` | frontend | Servidor de desarrollo |
| `npm run build` | frontend | Compila a `dist/` |
| `npm test` | frontend | Pruebas del frontend |

---

## 6. Base de datos

Modelo físico y lógico en `docs/modelo_fisico.png` y `docs/modelo_logico.png`.

| Tabla | Contenido |
|---|---|
| `usuarios` | Cuentas con rol, correo único y clave con hash |
| `clientes` | Empresas con RUC único |
| `tecnicos` | Personal con especialidad, disponibilidad y carga máxima |
| `especialidades` | Áreas técnicas |
| `categorias_servicio` | Categorías por especialidad |
| `parametros_operativos` | Horas de atención por prioridad |
| `solicitudes` | Órdenes de trabajo con estado y fechas |
| `asignaciones` | Historial de asignaciones y reasignaciones |
| `historial_solicitud` | Auditoría de cada transición de estado |
| `notificaciones` | Avisos por usuario |

La migración se encuentra en `backend/prisma/migrations/20261205064805_init/migration.sql` y es reproducible con `prisma migrate deploy`.

Además se incluye `docs/base_datos.sql`, un respaldo completo con el esquema y los datos de prueba, que se puede importar sin ejecutar Node:

```bash
mysql -u root -p < docs/base_datos.sql
```

### Respaldo y restauración

```bash
mysqldump -u root -p servigest_db > servigest_respaldo.sql
mysql -u root -p servigest_db < servigest_respaldo.sql
```

---

## 7. Seguridad

- Claves almacenadas con `bcryptjs` (10 rondas). Nunca se devuelven en las respuestas.
- Sesión con JWT firmado; expiración configurable.
- `verificarToken` responde `401` si falta el token, venció o el usuario está inactivo.
- `requiereRoles` responde `403` si el rol no corresponde.
- El rol se valida en el servidor en cada operación protegida, no en el navegador.
- Los secretos viven en `.env`, excluido por `.gitignore`; el repositorio solo incluye `.env.example`.
- El cliente solo accede a sus solicitudes y el técnico solo a las asignadas.

Cambio de clave: `PATCH /api/auth/clave` (usuario autenticado) y `PATCH /api/auth/usuarios/{id}/clave` (solo administrador, genera notificación).

---

## 8. Contrato de la API

Especificación completa en `docs/openapi.yaml` (OpenAPI 3.0.3, 24 rutas y 38 operaciones). La interfaz de Swagger se abre en `http://localhost:3000/api-docs` y el archivo crudo en `http://localhost:3000/api/openapi.yaml`.

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/auth/login` | Iniciar sesión |
| GET | `/api/auth/perfil` | Perfil autenticado |
| PATCH | `/api/auth/clave` | Cambiar la clave propia |
| PATCH | `/api/auth/usuarios/:id/clave` | Restablecer clave (administrador) |
| GET | `/api/solicitudes` | Listado paginado y filtrado |
| POST | `/api/solicitudes` | Registrar solicitud |
| GET | `/api/solicitudes/:id` | Detalle |
| PATCH | `/api/solicitudes/:id/estado` | Cambiar estado |
| POST | `/api/solicitudes/:id/asignaciones` | Asignar técnico |
| GET | `/api/solicitudes/:id/historial` | Auditoría |
| GET | `/api/dashboard/indicadores` | Métricas, con `desde` y `hasta` |
| GET | `/api/notificaciones` | Notificaciones del usuario |
| PATCH | `/api/notificaciones/:id/leida` | Marcar como leída |
| GET | `/api/notificaciones/stream` | SSE en vivo |

Catálogos: `/api/clientes`, `/api/tecnicos`, `/api/especialidades`, `/api/categorias` y `/api/parametros`.

Respuestas exitosas: `{ success, status_code, message, data, meta? }`.
Respuestas de error: `{ error: { code, message } }`.

---

## 9. Pruebas

```bash
cd backend
npm run pruebas

cd ../frontend
npm test
```

Resultado esperado: 33 pruebas de backend y 20 de frontend, todas correctas. El detalle está en `docs/pruebas.md`.

---

## 10. Despliegue reproducible

El sistema se entrega para ejecución local. Para publicarlo, cualquier proveedor con Node.js y MySQL sirve; el procedimiento es siempre el mismo.

### 10.1 Base de datos

1. Crear una instancia MySQL 8 en el proveedor.
2. Anotar host, puerto, usuario, clave y nombre de la base.

### 10.2 Backend

1. Crear un servicio web apuntando a la carpeta `backend`.
2. Comando de instalación: `npm install && npx prisma generate`.
3. Comando de arranque: `npm start`.
4. Cargar las variables de entorno del punto 4, con `CORS_ORIGIN` igual a la URL del frontend.
5. Ejecutar una vez `npm run setup` para crear la base, la migración y los datos.
6. Verificar `GET /api/salud`.

### 10.3 Frontend

1. Crear un sitio estático apuntando a `frontend`.
2. Comando de compilación: `npm run build`.
3. Directorio de salida: `dist`.
4. Variable `VITE_API_URL` con la URL pública del backend.
5. Volver al backend y actualizar `CORS_ORIGIN` con la URL del frontend.

### 10.4 Requisito de SSL

Si el proveedor exige conexión cifrada, agregar `?sslaccept=strict` al final de `DATABASE_URL` y configurar `ssl: { rejectUnauthorized: true }` en `backend/src/database/pool.js`.

---

## 11. Solución de problemas

| Síntoma | Causa | Solución |
|---|---|---|
| `P1000 Authentication failed` | Usuario o clave incorrectos | Revisar `DB_USER` y `DB_PASSWORD` |
| `P1001 Can't reach database server` | MySQL apagado o puerto distinto | Encender el servicio y revisar `DB_PORT` |
| `Base de datos no configurada` | Falta `.env` | Copiar `.env.example` a `.env` |
| `P3005 schema is not empty` | La base tiene tablas de otra versión | Borrar la base y repetir `npm run setup` |
| `EPERM query_engine-windows.dll.node` | La API estaba corriendo durante `prisma generate` | Detener la API y repetir `npm run setup` |
| El frontend muestra error de conexión | API apagada o `VITE_API_URL` incorrecta | Revisar `http://localhost:3000/api/salud` |
| `401 TOKEN_INVALIDO` al navegar | Token vencido | Volver a iniciar sesión |
