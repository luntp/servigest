# ServiGest

Plataforma web para la gestión de solicitudes de servicios técnicos, asignación de recursos y seguimiento operativo.

## Estructura

```
servigest/
  frontend/   Interfaz React (Vite)
  backend/    API REST (Node.js + Express + Prisma)
```

## Integrantes

| Integrante | Responsabilidad |
|---|---|
| Damian Luis | Frontend, manual de usuario y video |
| Anibal Chica | Base de datos, autenticación y deploy |
| John Taday | Solicitudes, asignaciones e historial |
| Xavier Salazar | Dashboard, notificaciones en tiempo real e integración |

## Documentación

| Archivo | Contenido |
|---|---|
| `docs/arquitectura.png` | Arquitectura: navegador, capas del servidor y base de datos |
| `docs/modelo_logico.png` | Modelo lógico: entidades, atributos y relaciones |
| `docs/modelo_fisico.png` | Modelo físico: las 10 tablas con tipos de datos |
| `docs/manual_tecnico.md` | Configuración, arquitectura, base de datos y despliegue |
| `docs/manual_usuario.md` | Uso del sistema por rol |
| `docs/pruebas.md` | Informe de pruebas, defectos y acciones correctivas |
| `docs/openapi.yaml` | Contrato OpenAPI 3.0.3 (24 rutas, 38 operaciones) |
| `docs/base_datos.sql` | Respaldo completo: esquema y datos de prueba |

## Requisitos

- Node.js 20.19 o superior
- MySQL 8 o MariaDB 10.6 o superior, con el servicio en ejecución
- Un usuario de MySQL que pueda crear bases de datos (`root` sirve)

## Backend

### 1. Instalar dependencias

```bash
cd backend
npm install
```

### 2. Crear el archivo de configuración

```bash
copy .env.example .env
```

En Linux o Mac es `cp .env.example .env`.

Abrir `.env` y cambiar el usuario, la clave y el puerto por los del MySQL propio:

```
DATABASE_URL="mysql://root:1234@localhost:3306/servigest_db"

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=1234
DB_NAME=servigest_db
DB_PORT=3306
```

- `DATABASE_URL` la usa Prisma.
- Las variables `DB_*` las usa `mysql2` para el dashboard.

Las dos tienen que apuntar al mismo servidor, al mismo usuario y a la misma base.

### 3. Crear la base, las tablas y los datos

```bash
npm run setup
```

Ese comando ejecuta, en orden:

| Paso | Qué hace |
|---|---|
| `node scripts/crear_base.js` | Crea la base `servigest_db` si no existe |
| `prisma migrate deploy` | Crea las 10 tablas con la migración del repositorio |
| `prisma generate` | Genera el cliente de Prisma |
| `node prisma/seed.js` | Carga usuarios, clientes, técnicos, especialidades, categorías, parámetros y 6 solicitudes |

El seed borra los registros anteriores y los vuelve a cargar, así que sirve para dejar el escenario limpio antes de una demostración (`npm run seed` repite solo ese último paso).

### 4. Iniciar la API

```bash
npm run dev
```

- API: `http://localhost:3000/api`
- Estado del servicio: `GET /api/salud` (responde `{"api":"ok","base":"ok"}` si MySQL está conectado)

## Frontend

```bash
cd frontend
npm install
npm run dev
```

Abrir `http://localhost:5173`. Si la API no está en `localhost:3000`, se puede cambiar creando `frontend/.env` con `VITE_API_URL=http://otro-host:3000/api`.

## Ver la base de datos

Los datos quedan en el servidor MySQL, no dentro de la carpeta del proyecto. Se puede revisar la base con cualquiera de estas opciones:

| Opción | Cómo |
|---|---|
| phpMyAdmin | Abrir `http://localhost/phpmyadmin` y elegir `servigest_db` |
| MySQL Workbench | Conectar a `127.0.0.1:3306` con el usuario y la clave del `.env` |
| Prisma Studio | `cd backend` y `npx prisma studio` (abre `http://localhost:5555`) |
| Consola | `mysql -u root -p` y después `USE servigest_db; SHOW TABLES;` |

Tablas principales: `usuarios`, `clientes`, `tecnicos`, `especialidades`, `categorias_servicio`, `parametros_operativos`, `solicitudes`, `asignaciones`, `historial_solicitud` y `notificaciones`.

## Errores frecuentes

| Mensaje | Causa | Solución |
|---|---|---|
| `P1000: Authentication failed` | Usuario o clave incorrectos | Revisar `DB_USER` y `DB_PASSWORD` |
| `P1001: Can't reach database server` | MySQL apagado o puerto equivocado | Encender el servicio y revisar `DB_PORT` |
| `ECONNREFUSED 127.0.0.1:3306` | Lo mismo, desde `mysql2` | Ídem anterior |
| `P3005: The database schema is not empty` | La base ya tenía tablas de otra versión | Borrar la base `servigest_db` y volver a correr `npm run setup` |
| `EPERM ... query_engine-windows.dll.node` | La API estaba corriendo durante `prisma generate` | Detener la API y repetir `npm run setup` |
| `Access denied for user ... (using password: YES)` | La clave tiene `@`, `:` o `/` sin codificar | Escribirla codificada (`@` → `%40`) |


## Usuarios de prueba

Todos usan la clave `1234`.

| Correo | Rol |
|---|---|
| admin@servigest.ec | administrador |
| coordinador@servigest.ec | coordinador |
| tecnico@servigest.ec | técnico |
| cliente@servigest.ec | cliente |

## Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| POST | /api/auth/login | Iniciar sesión |
| GET | /api/auth/perfil | Perfil autenticado |
| PATCH | /api/auth/clave | Cambiar la clave propia |
| PATCH | /api/auth/usuarios/:id/clave | Restablecer clave (solo administrador) |
| GET | /api/solicitudes | Listado paginado y filtrado |
| POST | /api/solicitudes | Registrar solicitud |
| GET | /api/solicitudes/:id | Detalle de la solicitud |
| PATCH | /api/solicitudes/:id/estado | Cambiar estado |
| POST | /api/solicitudes/:id/asignaciones | Asignar técnico |
| GET | /api/solicitudes/:id/historial | Historial de cambios |
| GET | /api/dashboard/indicadores | Métricas del tablero (con `desde` y `hasta`) |
| GET | /api/notificaciones | Notificaciones del usuario |
| PATCH | /api/notificaciones/:id/leida | Marcar notificación como leída |
| GET | /api/notificaciones/stream | Notificaciones en vivo por SSE (token en `?token=`) | |

Catálogos: `GET/POST/PUT/DELETE` en `/api/clientes`, `/api/tecnicos`, `/api/especialidades`, `/api/categorias` y `/api/parametros`. Los GET de clientes y técnicos requieren rol administrador o coordinador; las escrituras de catálogos y parámetros, solo administrador. Las actualizaciones usan `PUT`.

Parámetros de `GET /api/solicitudes`: `page` (mayor o igual a 1), `limit` (1 a 50, por defecto 10), `estado`, `prioridad`, `clienteId`, `tecnicoId`, `desde`, `hasta`, `busqueda` y `sede`.

Cuerpo de `POST /api/solicitudes`: `{ categoriaId, prioridad, descripcion, sede, equipo, adjunto? }`. Si la crea un administrador o coordinador debe incluir `clienteId`; si la crea un cliente, se toma de su usuario.

Las respuestas exitosas usan `{ success, data, meta, message }` y los errores `{ error: { code, message } }`.

## Estado

Aplicación integrada: autenticación con JWT, cambio y restablecimiento de clave, catálogos, solicitudes con asignación e historial, dashboard con filtros por fecha y evolución diaria, y notificaciones en vivo por SSE. El frontend consume la API real.

Pruebas: 33 de backend y 20 de frontend, todas correctas (`npm run pruebas` y `npm test`). El detalle está en `docs/pruebas.md` y el contrato de la API en `docs/openapi.yaml` y en la ruta `/api-docs`.
